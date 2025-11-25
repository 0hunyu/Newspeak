import os
import json
import subprocess
from kafka import KafkaConsumer
from dotenv import load_dotenv

# ------------------------------
# 설정
# ------------------------------
# 환경변수에서 가져오기
load_dotenv()
HOST_NAME = os.environ["KAFKA_HOST_NAME"]

KAFKA_BOOTSTRAP = f'{HOST_NAME}:9092'
KAFKA_TOPIC = "keyword-topic"
TEMP_DIR = "./data/news_files"  # 임시 파일 저장 디렉토리

os.makedirs(TEMP_DIR, exist_ok=True)

# ------------------------------
# Kafka Consumer
# ------------------------------
consumer = KafkaConsumer(
    KAFKA_TOPIC,                                                 # 구독할 토픽 이름
    bootstrap_servers=[KAFKA_BOOTSTRAP],                         # Kafka 서버 주소 리스트
    auto_offset_reset='earliest',                                # 이전 커밋된 오프셋이 없으면 처음부터 읽기
    enable_auto_commit=True,                                     # 메시지 읽은 위치를 Kafka가 자동으로 커밋
    group_id='keyword-group',                                    # 컨슈머 그룹 ID
    value_deserializer=lambda x: json.loads(x.decode('utf-8'))   # 메시지를 JSON으로 디코딩
)


print("Kafka consumer started, waiting for messages...")

# ------------------------------
# 메시지 처리: category별 파일 저장
# ------------------------------
file_counters = {}  # category별 파일 번호 관리

for message in consumer:
    data = message.value

    # END 메시지 수신 시
    if data.get("type") == "END":
        # 처리할 카테고리 리스트
        categories = ["business", "sports", "entertainment", "tech"]
        print("END 메시지 수신, 파일 저장 종료")

        # subprocess를 이용해 동시에 실행
        processes = []
        for cat in categories:
            p = subprocess.Popen(["python", "./word_count.py", cat])
            processes.append(p)

        # 모든 스크립트 종료까지 대기
        for p in processes:
            p.wait()

        print("모든 카테고리 키워드 처리 완료")
        consumer.commit()
        break

    category = data.get("category", "uncategorized")
    category_dir = os.path.join(TEMP_DIR, category)
    os.makedirs(category_dir, exist_ok=True)

    # 파일 번호 증가
    file_index = file_counters.get(category, 1)
    file_path = os.path.join(category_dir, f"article_{file_index:04d}.json")
    file_counters[category] = file_index + 1

    # 파일 저장
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"Saved: {file_path}")
