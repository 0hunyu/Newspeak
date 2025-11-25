import subprocess
import sys
import json
import time
import os
import multiprocessing as mp
from multiprocessing.queues import Queue as MPQueue
from multiprocessing.synchronize import Event as MPEvent 
from queue import Empty
from dotenv import load_dotenv

# load .env
load_dotenv()

# 환경변수에서 가져오기
EC2_IP = os.environ.get('KAFKA_HOST_NAME')
JSON_FILE_PATH = os.environ.get('JSON_FILE_PATH')

def install_package(package):
    try:
        __import__(package)
    except ImportError:
        print(f"{package} 패키지가 설치되어 있지 않습니다. 설치 중...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", package])
        print(f"{package} 설치 완료!")

# 필요한 패키지 자동 설치
install_package("kafka-python")
install_package("python-dotenv")
install_package("zstandard")

from kafka import KafkaProducer
from dotenv import load_dotenv

load_dotenv()

# 환경변수에서 가져오기
EC2_IP = os.environ["KAFKA_HOST_NAME"]
JSON_FILE_PATH = os.environ["JSON_FILE_PATH"]

TOPIC_NAME = "control-topic"
WORKERS = int(os.getenv("KAFKA_PRODUCER_WORKERS", "8"))
QUEUE_MAXSIZE = int(os.getenv("KAFKA_QUEUE_MAXSIZE", "5000"))

def make_producer():
    return KafkaProducer(
        bootstrap_servers=[f'{EC2_IP}:9092'],
        batch_size=1_048_576,
        linger_ms=200,
        buffer_memory=536_870_912,
        max_request_size=20_000_000,
        compression_type='zstd',
        acks=1,
        retries=0,
        max_in_flight_requests_per_connection=20,
        request_timeout_ms=8_000,
        delivery_timeout_ms=300_000,
        max_block_ms=15_000
    )

def worker(proc_id: int, q: MPQueue, stop: MPEvent):
    producer = make_producer()

    sent_since_flush = 0
    last_flush = time.time()

    # flush 지터: 워커별로 다른 간격/시간
    FLUSH_COUNT_BASE = 50_000       # 건수 기준 기본값
    FLUSH_COUNT_JITTER = 5_000      # 워커별 건수 차등
    flush_count_target = FLUSH_COUNT_BASE + proc_id * FLUSH_COUNT_JITTER

    FLUSH_TIME_BASE = 2.0           # 초 기준 기본값
    FLUSH_TIME_JITTER = 0.3         # 워커별 시간 차등
    flush_time_target = FLUSH_TIME_BASE + proc_id * FLUSH_TIME_JITTER

    try:
        while not stop.is_set():
            try:
                payload = q.get(timeout=0.2)  # bytes 또는 None
            except Empty:
                # 시간 기준 주기 flush (워커별 상이한 간격)
                now = time.time()
                if now - last_flush > flush_time_target:
                    producer.flush()
                    last_flush = now
                    sent_since_flush = 0
                continue

            if payload is None:
                break

            # 큐에서 받은 payload는 이미 bytes
            producer.send(TOPIC_NAME, value=payload)
            sent_since_flush += 1

            # 건수 기준 flush (워커별 상이한 임계치)
            if sent_since_flush >= flush_count_target:
                producer.flush()
                last_flush = time.time()
                sent_since_flush = 0
    finally:
        try:
            producer.flush()
        except Exception:
            pass
        producer.close()

# JSON 파일 읽어서 Kafka로 전송 (메인 프로세스는 파일 읽고 큐에 넣기 + 진행 로그)
def send_json_to_kafka(json_file_path):
    try:
        print(f"파일 읽기 시작: {json_file_path}")
        start_time = time.time()

        with open(json_file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)

        load_time = time.time()
        print(f"파일 로드 완료 ({load_time - start_time:.2f}초)")

        sent_count = 0

        if isinstance(data, list):
            total_items = len(data)
            print(f"총 {total_items}개 메시지 전송 시작...")

            # 멀티프로세스 준비
            mp.freeze_support()
            
            ctx = mp.get_context("spawn")
            
            q = ctx.Queue(maxsize=QUEUE_MAXSIZE)
            stop = ctx.Event()
            procs = [mp.Process(target=worker, args=(i, q, stop), daemon=True) for i in range(WORKERS)]
            for p in procs:
                p.start()

            # 메인에서 큐에 적재 (여기서 JSON -> bytes 직렬화 후 큐에 넣음)
            for item in data:
                payload = json.dumps(item, ensure_ascii=False).encode('utf-8')
                q.put(payload)  # 큐가 꽉 차면 백프레셔로 속도 조절
                sent_count += 1
                if sent_count % 10000 == 0:
                    print(f"진행률: {sent_count}/{total_items} ({sent_count/total_items*100:.1f}%)")

            # 워커 종료 신호
            for _ in procs:
                q.put(None)
            for p in procs:
                p.join()

        else:
            # 단일 객체는 단일 프로듀서로 전송 (bytes로 직렬화)
            producer = make_producer()
            payload = json.dumps(data, ensure_ascii=False).encode('utf-8')
            producer.send(TOPIC_NAME, value=payload)
            producer.flush()
            producer.close()
            sent_count = 1

        end_time = time.time()
        total_time = end_time - start_time
        send_time = end_time - load_time

        print(f"전송 완료!")
        print(f"- 총 메시지: {sent_count}개")
        print(f"- 전체 시간: {total_time:.2f}초")
        print(f"- 전송 시간: {send_time:.2f}초")
        if send_time > 0:
            print(f"- 전송 속도: {sent_count/send_time:.0f} 메시지/초")

    except FileNotFoundError:
        print(f"파일을 찾을 수 없습니다: {json_file_path}")
    except json.JSONDecodeError:
        print(f"JSON 파일 형식이 올바르지 않습니다: {json_file_path}")
    except Exception as e:
        print(f"오류 발생: {e}")

if __name__ == "__main__":
    send_json_to_kafka(JSON_FILE_PATH)