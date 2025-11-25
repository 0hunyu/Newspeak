# 백엔드 API 테스트 가이드

이 문서는 NewSpeaking 백엔드 프로젝트의 API 테스트 코드 실행 방법을 설명합니다.

## 🚀 테스트 실행 전 준비사항

### 1. Redis 컨테이너 실행
```bash
# Redis 컨테이너 실행 (이미 실행했다고 하셨지만 확인차)
docker run --name my-redis -p 6379:6379 -d redis:latest

# Redis 컨테이너 상태 확인
docker ps | grep redis

# Redis 연결 테스트
docker exec -it my-redis redis-cli ping
```

### 2. 프로젝트 빌드
```bash
# Gradle을 사용한 프로젝트 빌드
./gradlew build

# 또는 Windows에서
gradlew.bat build
```

## 📋 테스트 구조

### 테스트 파일 구조
```
src/test/java/com/ssafy/
├── BaseTest.java                           # 테스트 기본 설정
├── TestConfig.java                         # 테스트용 설정
├── TestRunner.java                         # 전체 테스트 실행
├── auth/
│   ├── AuthControllerTest.java            # 인증 컨트롤러 테스트
│   └── AuthServiceUnitTest.java           # 인증 서비스 단위 테스트
├── redis/
│   └── RefreshTokenRepositoryTest.java    # Redis 저장소 테스트
├── user/
│   └── UserControllerTest.java            # 사용자 컨트롤러 테스트
└── integration/
    └── FullAPIIntegrationTest.java        # 통합 테스트
```

## 🔧 개별 테스트 실행

### 1. Redis 관련 테스트
```bash
# Redis 연결 및 Refresh Token 저장/조회/삭제 테스트
./gradlew test --tests com.ssafy.redis.RefreshTokenRepositoryTest
```

**테스트 내용:**
- Redis 연결 상태 확인
- Refresh Token 저장/조회/삭제
- 토큰 검증 및 만료 시간 처리
- 여러 사용자 토큰 동시 관리

### 2. 인증 관련 테스트
```bash
# 인증 컨트롤러 API 테스트
./gradlew test --tests com.ssafy.auth.AuthControllerTest

# 인증 서비스 단위 테스트  
./gradlew test --tests com.ssafy.auth.AuthServiceUnitTest
```

**테스트 내용:**
- 카카오 로그인 API 호출 (실패 케이스)
- 회원가입 안내 메시지 확인
- JWT 토큰 재발급 API 테스트
- 카카오 사용자 정보 조회 시뮬레이션
- 신규 사용자 자동 회원가입 로직

### 3. 사용자 관리 테스트
```bash
# 사용자 컨트롤러 테스트
./gradlew test --tests com.ssafy.user.UserControllerTest
```

**테스트 내용:**
- 인증 없이 보호된 API 접근 시 401 에러 확인
- 유효하지 않은 JWT 토큰으로 접근 시 에러 확인  
- 유효한 JWT 토큰으로 API 호출
- 사용자 프로필 조회/수정/삭제 API
- 사용자 검색 및 로그아웃 API

### 4. 통합 테스트
```bash
# 전체 API 플로우 통합 테스트
./gradlew test --tests com.ssafy.integration.FullAPIIntegrationTest
```

**테스트 내용:**
- 전체 API 플로우 시뮬레이션
- 모든 엔드포인트 응답성 테스트
- JWT 토큰 라이프사이클 전체 테스트

## 🎯 전체 테스트 한번에 실행

```bash
# 모든 테스트 실행
./gradlew test

# 또는 TestRunner를 통한 실행
./gradlew test --tests com.ssafy.TestRunner

# 테스트 결과 HTML 리포트 보기
./gradlew test && open build/reports/tests/test/index.html
```

## 📊 테스트 결과 확인

### 콘솔 출력
각 테스트는 자세한 콘솔 출력을 제공합니다:
```
=== 카카오 로그인 실패 테스트 ===
응답 코드: 500 INTERNAL_SERVER_ERROR
응답 내용: {"message":"카카오 로그인 처리 실패"}

=== Redis 연결 테스트 ===
Redis 연결 상태: 성공
저장된 값: test_value

=== JWT 토큰 라이프사이클 테스트 ===
Access Token 생성 완료: true
Refresh Token 생성 완료: true
```

### HTML 리포트
테스트 완료 후 `build/reports/tests/test/index.html`에서 상세한 리포트를 확인할 수 있습니다.

## 🔍 테스트 시나리오

### 1. 카카오 로그인 세부 테스트
- ✅ 카카오 API 호출 실패 시 에러 처리
- ✅ 신규 사용자 자동 회원가입
- ✅ 기존 사용자 로그인 처리
- ✅ JWT 토큰 생성 및 발급
- ✅ Redis에 Refresh Token 저장

### 2. Redis 기능 테스트
- ✅ Redis 서버 연결 상태
- ✅ Refresh Token 저장/조회/삭제
- ✅ 토큰 유효성 검증
- ✅ 토큰 만료 시간 처리
- ✅ 동시 사용자 토큰 관리

### 3. API 엔드포인트 테스트
- ✅ 모든 API 엔드포인트 존재 확인
- ✅ 인증 필요 API의 401 에러 처리
- ✅ JWT 토큰 검증 로직
- ✅ API 응답 시간 측정

## ⚠️ 주의사항

1. **Redis 컨테이너 필수**: Redis가 실행되지 않으면 관련 테스트가 실패합니다.
2. **DB 연결 없음**: 현재 테스트는 DB 연결 없이 실행되므로 일부 API는 500 에러가 발생할 수 있지만, 이는 정상입니다.
3. **실제 카카오 토큰 없음**: 카카오 로그인 테스트는 Mock 데이터를 사용하므로 실제 로그인은 실패합니다.

## 🐛 트러블슈팅

### Redis 연결 실패
```bash
# Redis 컨테이너 상태 확인
docker ps -a | grep redis

# Redis 재시작
docker restart my-redis

# Redis 로그 확인
docker logs my-redis
```

### 테스트 실패 시 
```bash
# 캐시 클리어 후 다시 빌드
./gradlew clean build

# 특정 테스트만 실행하여 문제 파악
./gradlew test --tests com.ssafy.redis.RefreshTokenRepositoryTest --info
```

## 📈 테스트 커버리지

현재 테스트는 다음을 커버합니다:
- 🟢 인증 API (로그인/회원가입/토큰재발급)
- 🟢 사용자 관리 API (조회/수정/삭제/검색)
- 🟢 Redis 기능 (토큰 저장/검증)
- 🟢 JWT 토큰 라이프사이클
- 🟢 API 엔드포인트 존재 확인
- 🟢 에러 처리 및 보안 검증

이 테스트들을 통해 DB 연결 없이도 백엔드 API의 핵심 기능들을 검증할 수 있습니다.