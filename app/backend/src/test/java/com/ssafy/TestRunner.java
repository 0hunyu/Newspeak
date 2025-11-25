package com.ssafy;

import org.junit.platform.suite.api.IncludePackages;
import org.junit.platform.suite.api.SelectPackages;
import org.junit.platform.suite.api.Suite;

/**
 * 모든 테스트를 실행하는 테스트 스위트
 * 
 * 이 클래스는 프로젝트의 모든 테스트를 순차적으로 실행합니다.
 * 각 테스트는 독립적으로 실행되며, Redis와 JWT 토큰을 이용한 
 * 백엔드 API의 전체 기능을 검증합니다.
 * 
 * 실행 순서:
 * 1. Redis 연결 및 기본 동작 테스트
 * 2. JWT 토큰 생성 및 검증 테스트  
 * 3. 인증 관련 API 테스트
 * 4. 사용자 관리 API 테스트
 * 5. 통합 테스트
 * 
 * 사전 조건:
 * - Docker Redis 컨테이너가 실행 중이어야 함
 * - application-test.yml 설정이 올바르게 구성되어야 함
 */
@Suite
@SelectPackages({
    "com.ssafy.redis",      // Redis 관련 테스트
    "com.ssafy.auth",       // 인증 관련 테스트  
    "com.ssafy.user",       // 사용자 관리 테스트
    "com.ssafy.integration" // 통합 테스트
})
@IncludePackages({
    "com.ssafy.redis",
    "com.ssafy.auth", 
    "com.ssafy.user",
    "com.ssafy.integration"
})
public class TestRunner {
    // JUnit 5의 @Suite 어노테이션을 사용하여 모든 테스트 패키지를 실행
}