개발용 데이터베이스 환경 구축 하기
---
# Local PC의 저장공간을 마운트하기
1. `/scripts/.env` 파일을 생성한다.
2. `PGDATA_PATH` 변수명으로 마운트할 본인만의 Local PC 경로를 선언한다.
   * 예시) `PGDATA_PATH=C:\Users\SSAFY\Desktop\db-data`

# 데이터베이스 실행하기
1. Terminal 을 실행한다.
2. `/scripts` 경로로 이동한다.
3. `docker compose up -d` 실행
4. 끝

# 키워드 데이터 삽입하기
1. `based_keyword_${DATE}.csv` 파일을 내려받는다.
2. `docker cp based_keyword_${DATE}.csv spec-db:/tmp/keyword.csv`
3. `docker exec -it spec-db psql -U root -d spec_db -c "COPY keyword(txt, embedding, txt_ko, ipa) FROM '/tmp/keyword.csv' WITH (FORMAT csv, HEADER true);"`  

⚠️주의: keyword 스키마가 미리 생성되어 있는지 확인할 것
