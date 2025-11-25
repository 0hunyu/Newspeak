# 프로젝트 실행 가이드

## 1️⃣ 환경 변수 설정

로컬/배포 환경과 데이터 경로에 따라 `.env` 파일을 설정해야 합니다.

```dotenv
# 예시 .env 파일
KAFKA_HOST_NAME=j13c204.p.ssafy.io
JSON_FILE_PATH=./data.json
```

- **로컬 환경**: 로컬 IP 또는 호스트 이름 설정 (로컬에서는 ipconfig 명령으로 로컬 환경 ip를 사용해야 함. ex.192.168.100.143)
- **배포 환경**: EC2 등 실제 서버 주소 설정  

---

## 2️⃣ Docker Compose 실행

### 로컬 환경

```bash
docker-compose -f docker-compose-local.yml up -d
```

### 배포 환경

```bash
docker-compose up -d
```

---

## 3️⃣ Spark 로그 확인

Spark 실행 상태를 확인하려면:

```bash
docker logs -f spark
```

실행이 정상적으로 완료되면 아래와 같은 화면을 확인할 수 있습니다:

![실행 예시](./sparkLog.png)

---

## 4️⃣ Kafka 데이터 전송 테스트

데이터 전송 테스트가 필요한 경우 `kafkaTest.py`를 실행합니다:

```bash
python kafkaTest.py
```

- JSON 파일 경로는 `.env`에서 설정한 `JSON_FILE_PATH`를 사용합니다.  
- 전송 상태 및 속도 로그가 터미널에 출력됩니다.

# 데이터 전처리 가이드

1. kafka 를 통해 뉴스 데이터를 JSON 포맷으로 받는다.
2. pyspark 로 데이터를 전처리한다.
3. 전처리가 완료된 파일 (`/opt/bitnami/preproc_out`) 로 word2vec 모델을 학습한다.
4. 전처리가 완료된 파일에 한글 뜻을 나타내는 데이터를 추가한다. (2차 MVP)
5. word2vec 에서 단어를 임베딩한 결과를 csv 포맷으로 다운 받는다.
6. DB에 저장한다.
