import os, json, re, time, math, traceback
from collections import Counter

from pyspark.sql import SparkSession
from pyspark.sql.functions import col, expr

# ===== Spark + Kafka 패키지 =====
os.environ['PYSPARK_SUBMIT_ARGS'] = (
    '--packages org.apache.spark:spark-sql-kafka-0-10_2.12:3.4.1,'
    'org.apache.kafka:kafka-clients:3.4.1 pyspark-shell'
)

# ===== NLTK/Gensim 준비 =====
import nltk
from nltk.corpus import wordnet, stopwords
from nltk.tokenize import sent_tokenize, word_tokenize

# 필요 리소스 다운로드(이미 설치돼 있으면 skip)
nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)
nltk.download('wordnet', quiet=True)
nltk.download('omw-1.4', quiet=True)

from gensim.models.phrases import Phrases, Phraser

print("Spark 세션 생성 중...")
spark = SparkSession.builder \
    .appName("MessageProcessor-Integrated") \
    .config("spark.jars.packages",
            "org.apache.spark:spark-sql-kafka-0-10_2.12:3.4.1,"
            "org.apache.kafka:kafka-clients:3.4.1") \
    .getOrCreate()
print("Spark 세션 생성 완료!")

# ===== 불용어/필터 =====
STOP = set(stopwords.words('english'))
STOP.update({
    "'s","''","``","n't","'re","'ve","'m","'ll",
    "bbc","guardian","guadian","nypost","reuters","ap",
    "mr","mrs","said","says","say","would","could","should",
    "pm","am","gmt","bst","est","edt","ist",
})
REMOVE_TOKENS_WITH_DIGITS = True
_wordnet_cache = {}

def in_wordnet(token: str) -> bool:
    hit = _wordnet_cache.get(token)
    if hit is not None:
        return hit
    ok = bool(wordnet.synsets(token))
    _wordnet_cache[token] = ok
    return ok

def clean_tokens(tokens):
    # 소문자화
    toks = [t.lower() for t in tokens]
    # 알파벳과 하이픈만 유지
    toks = [re.sub(r"[^a-z-]", "", t) for t in toks]
    # 숫자 포함 토큰 제거 옵션
    if REMOVE_TOKENS_WITH_DIGITS:
        toks = [t for t in toks if t and not re.search(r"\d", t)]
    else:
        toks = [t for t in toks if t]
    # 불용어/한 글자/앞이 '-' 인 토큰 제거
    toks = [
        t for t in toks
        if t not in STOP and len(t) > 1 and not t.startswith("-")
           and t not in {"'", "''", "``"}
    ]

    return toks

def article_to_sent_tokens(title: str, body: str):
    text = f"{title or ''}. {body or ''}"
    out = []
    for s in sent_tokenize(text):
        toks = clean_tokens(word_tokenize(s))
        if len(toks) >= 3:
            out.append(toks)
    return out

def drop_unknown_compounds(sentence_tokens):
    """ WordNet에 없는 '_' 복합어 제거 """
    out = []
    for t in sentence_tokens:
        if "_" in t:
            if in_wordnet(t):
                out.append(t)
            else:
                continue
        else:
            out.append(t)
    return out

# ===== Kafka 소스 =====
print("Kafka에서 데이터 읽기...")
df = spark.readStream \
    .format("kafka") \
    .option("kafka.bootstrap.servers", "kafka:9092") \
    .option("subscribe", "control-topic") \
    .option("maxOffsetsPerTrigger", 50000) \
    .load()

print("스트리밍 쿼리 설정 중...")

# ===== 바이그램 전처리 파라미터 =====
PHRASE_MIN_COUNT = 10     
PHRASE_THRESHOLD = 30.0  
PHRASE_DELIMITER = "_"

OUT_DIR = os.environ.get("OUT_DIR", "preproc_out")
os.makedirs(OUT_DIR, exist_ok=True)

def process_batch(batch_df, batch_id: int):
    start_ts = time.strftime("%Y%m%d-%H%M%S")
    print(f"\n=== Batch {batch_id} 시작 @ {start_ts} ===")
    t0 = time.time()   

    try:
        # Kafka value를 문자열로 변환
        it = (
            batch_df.selectExpr("CAST(value AS STRING) AS value")
                    .toLocalIterator()
        )

        docs = []
        for row in it:
            try:
                msg = json.loads(row.value)
            except Exception as e:
                print(f"[{batch_id}] JSON decode 실패: {e}; value={row.value[:200]!r}")
                continue

            # type == END 는 제어 메시지로 분리
            if isinstance(msg, dict) and msg.get("type") == "END":
                print(f"[{batch_id}] END 메시지 수신 -> 배치 종료 신호")
                continue

            # dict 또는 list[dict] 허용
            if isinstance(msg, dict):
                docs.append(msg)
            elif isinstance(msg, list):
                docs.extend([m for m in msg if isinstance(m, dict)])
            else:
                print(f"[{batch_id}] 지원되지 않는 메시지 타입: {type(msg)}")

        print(f"[{batch_id}] 수집된 문서 수: {len(docs)}")
        if not docs:
            return

        # -------- 기사 -> 문장 토큰 --------
        sentences = []
        total_articles = 0
        for art in docs:
            title = art.get("title", "")
            body  = art.get("body", "")
            if not title and not body:
                text = art.get("text", "")
                if text:
                    sentences.extend(article_to_sent_tokens("", text))
                    total_articles += 1
                continue
            sentences.extend(article_to_sent_tokens(title, body))
            total_articles += 1

        print(f"[{batch_id}] #articles≈{total_articles}, #sentences={len(sentences)}")
        if not sentences:
            return

        # -------- 바이그램 학습 & 적용 --------
        bigram = Phrases(
            sentences,
            min_count=PHRASE_MIN_COUNT,
            threshold=PHRASE_THRESHOLD,
            delimiter=PHRASE_DELIMITER
        )
        bigram_ph = Phraser(bigram)

        sentences_ph = [bigram_ph[s] for s in sentences]

        # -------- WordNet 없는 복합어 제거 --------
        sentences_final = [drop_unknown_compounds(s) for s in sentences_ph]

        # -------- 저장 (JSONL / TXT) --------
        prefix = f"batch{batch_id}_{start_ts}"
        path_jsonl = os.path.abspath(os.path.join(OUT_DIR, f"{prefix}_sentences.jsonl"))
        path_txt   = os.path.abspath(os.path.join(OUT_DIR, f"{prefix}_sentences.txt"))

        with open(path_jsonl, "w", encoding="utf-8") as f:
            for s in sentences_final:
                json.dump(s, f, ensure_ascii=False)
                f.write("\n")
        with open(path_txt, "w", encoding="utf-8") as f:
            for s in sentences_final:
                f.write(" ".join(s) + "\n")

        print(f"[{batch_id}] saved:\n - {path_jsonl}\n - {path_txt}")

    except Exception as e:
        print(f"[{batch_id}] ERROR: {e}\n{traceback.format_exc()}")
        # 예외를 밖으로 올리지 않으면 스트림은 계속 돈다.
        # 필요 시 실패 입력을 DLQ 저장하는 로직 추가.
    finally:
        t1 = time.time()
        elapsed = t1 - t0
        print(f"=== Batch {batch_id} 완료: 처리 시간 {elapsed:.2f}초 ===")


query = (
    df.writeStream
      .foreachBatch(process_batch)
      .trigger(processingTime="10 seconds")
      .start()
)

print("Kafka Consumer 시작됨 - 메시지 대기 중...")
query.awaitTermination()
