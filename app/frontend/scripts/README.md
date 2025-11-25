# FE Local 개발 환경 세팅

## 환경 설정
### 1. .env 추가
```
├─scripts
│  └─ .env # docker-compose 용 env 추가
│  └─ .env.local # backend 용 env 추가
│  └─. docker-compose.yml # 스크립트 실행
│  └─postgres
│      └─init
```

## 실행
```
# 프로젝트 루트 경로 내 scripts 폴더 이동
cd c204-spec-fe\scripts

# 아래의 커맨드 실행
docker compose up -d
```
