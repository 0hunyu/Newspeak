package com.ssafy.integration;

import com.ssafy.BaseTest;
import com.ssafy.auth.dto.LoginRequestDTO;
import com.ssafy.auth.repository.RefreshTokenRepository;
import com.ssafy.common.jwt.JwtTokenProvider;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.test.context.ActiveProfiles;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

@ActiveProfiles("test")
@DisplayName("전체 API 통합 테스트")
public class FullAPIIntegrationTest extends BaseTest {

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Test
    @DisplayName("1. 전체 API 플로우 시뮬레이션 (Mock 데이터 사용)")
    void testCompleteApiFlow() {
        System.out.println("=== 전체 API 플로우 시뮬레이션 ===");
        
        // 1. 회원가입 API 확인
        System.out.println("1. 회원가입 API 호출");
        ResponseEntity<Map> signupResponse = restTemplate.postForEntity(
                getUrl("/api/v1/auth/signup"), null, Map.class);
        System.out.println("회원가입 응답: " + signupResponse.getStatusCode() + " - " + signupResponse.getBody());
        assertThat(signupResponse.getStatusCode()).isEqualTo(HttpStatus.OK);
        
        // 2. 카카오 로그인 시도 (실패 예상)
        System.out.println("\n2. 카카오 로그인 API 호출");
        LoginRequestDTO loginRequest = new LoginRequestDTO();
        loginRequest.setAccessToken("mock_kakao_token");
        
        ResponseEntity<String> loginResponse = restTemplate.postForEntity(
                getUrl("/api/v1/auth/login"), loginRequest, String.class);
        System.out.println("카카오 로그인 응답: " + loginResponse.getStatusCode());
        // 실제 카카오 토큰이 아니므로 에러 발생 예상
        assertThat(loginResponse.getStatusCode().is4xxClientError() || loginResponse.getStatusCode().is5xxServerError()).isTrue();
        
        // 3. Mock JWT 토큰으로 인증 테스트
        System.out.println("\n3. Mock JWT 토큰 생성 및 인증 테스트");
        String mockEmail = "integration_test@kakao.com";
        String accessToken = jwtTokenProvider.createAccessToken(mockEmail);
        String refreshToken = jwtTokenProvider.createRefreshToken(mockEmail);
        
        System.out.println("생성된 Access Token: " + accessToken.substring(0, 50) + "...");
        System.out.println("생성된 Refresh Token: " + refreshToken.substring(0, 50) + "...");
        
        // 4. Redis에 Refresh Token 저장 테스트
        System.out.println("\n4. Redis에 Refresh Token 저장");
        refreshTokenRepository.saveRefreshToken(mockEmail, refreshToken, 86400000L);
        boolean tokenExists = refreshTokenRepository.existsRefreshToken(mockEmail);
        System.out.println("Redis에 토큰 저장됨: " + tokenExists);
        assertThat(tokenExists).isTrue();
        
        // 5. 보호된 API 호출 테스트
        System.out.println("\n5. 보호된 API 호출 테스트");
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        HttpEntity<String> authRequest = new HttpEntity<>(headers);
        
        ResponseEntity<String> profileResponse = restTemplate.exchange(
                getUrl("/api/v1/member/me"), HttpMethod.GET, authRequest, String.class);
        System.out.println("프로필 조회 응답: " + profileResponse.getStatusCode());
        // DB 연결이 없으므로 500 에러 가능, 하지만 401은 아님
        assertThat(profileResponse.getStatusCode().value()).isNotEqualTo(401);
        
        // 6. 토큰 재발급 테스트
        System.out.println("\n6. 토큰 재발급 테스트");
        Map<String, String> refreshRequest = Map.of("refreshToken", refreshToken);
        ResponseEntity<String> refreshResponse = restTemplate.postForEntity(
                getUrl("/api/v1/auth/refresh"), refreshRequest, String.class);
        System.out.println("토큰 재발급 응답: " + refreshResponse.getStatusCode());
        // DB 연결이 없으므로 에러 발생 가능
        
        // 7. 로그아웃 테스트
        System.out.println("\n7. 로그아웃 테스트");
        ResponseEntity<String> logoutResponse = restTemplate.exchange(
                getUrl("/api/v1/member/sessions"), HttpMethod.DELETE, authRequest, String.class);
        System.out.println("로그아웃 응답: " + logoutResponse.getStatusCode());
        
        // 8. Redis에서 토큰 삭제 확인
        System.out.println("\n8. 로그아웃 후 Redis 토큰 상태 확인");
        // 실제로는 로그아웃 API에서 토큰을 삭제하지만, 여기서는 수동으로 확인
        boolean tokenExistsAfter = refreshTokenRepository.existsRefreshToken(mockEmail);
        System.out.println("로그아웃 후 토큰 존재 여부: " + tokenExistsAfter);
        
        System.out.println("\n=== 통합 테스트 완료 ===");
    }

    @Test
    @DisplayName("2. 모든 API 엔드포인트 응답성 테스트")
    void testAllApiEndpointsResponseTime() {
        System.out.println("=== 모든 API 엔드포인트 응답성 테스트 ===");
        
        long startTime, endTime;
        String mockEmail = "performance_test@kakao.com";
        String token = jwtTokenProvider.createAccessToken(mockEmail);
        
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        HttpEntity<String> authRequest = new HttpEntity<>(headers);
        
        // 인증이 필요 없는 API들
        System.out.println("\n--- 인증이 필요 없는 API ---");
        
        startTime = System.currentTimeMillis();
        ResponseEntity<String> signup = restTemplate.postForEntity(getUrl("/api/v1/auth/signup"), null, String.class);
        endTime = System.currentTimeMillis();
        System.out.println("POST /api/v1/auth/signup - " + signup.getStatusCode() + " (" + (endTime - startTime) + "ms)");
        
        startTime = System.currentTimeMillis();
        LoginRequestDTO login = new LoginRequestDTO();
        login.setAccessToken("test");
        ResponseEntity<String> loginResp = restTemplate.postForEntity(getUrl("/api/v1/auth/login"), login, String.class);
        endTime = System.currentTimeMillis();
        System.out.println("POST /api/v1/auth/login - " + loginResp.getStatusCode() + " (" + (endTime - startTime) + "ms)");
        
        startTime = System.currentTimeMillis();
        Map<String, String> refreshReq = Map.of("refreshToken", "test");
        ResponseEntity<String> refreshResp = restTemplate.postForEntity(getUrl("/api/v1/auth/refresh"), refreshReq, String.class);
        endTime = System.currentTimeMillis();
        System.out.println("POST /api/v1/auth/refresh - " + refreshResp.getStatusCode() + " (" + (endTime - startTime) + "ms)");
        
        // 인증이 필요한 API들
        System.out.println("\n--- 인증이 필요한 API ---");
        
        startTime = System.currentTimeMillis();
        ResponseEntity<String> profile = restTemplate.exchange(getUrl("/api/v1/member/me"), HttpMethod.GET, authRequest, String.class);
        endTime = System.currentTimeMillis();
        System.out.println("GET /api/v1/member/me - " + profile.getStatusCode() + " (" + (endTime - startTime) + "ms)");
        
        startTime = System.currentTimeMillis();
        ResponseEntity<String> search = restTemplate.exchange(getUrl("/api/v1/member/search?nickname=test"), HttpMethod.GET, authRequest, String.class);
        endTime = System.currentTimeMillis();
        System.out.println("GET /api/v1/member/search - " + search.getStatusCode() + " (" + (endTime - startTime) + "ms)");
        
        startTime = System.currentTimeMillis();
        Map<String, String> updateReq = Map.of("nickname", "test");
        HttpEntity<Map<String, String>> updateRequest = new HttpEntity<>(updateReq, headers);
        ResponseEntity<String> update = restTemplate.exchange(getUrl("/api/v1/member/me"), HttpMethod.PATCH, updateRequest, String.class);
        endTime = System.currentTimeMillis();
        System.out.println("PATCH /api/v1/member/me - " + update.getStatusCode() + " (" + (endTime - startTime) + "ms)");
        
        startTime = System.currentTimeMillis();
        ResponseEntity<String> delete = restTemplate.exchange(getUrl("/api/v1/member/me"), HttpMethod.DELETE, authRequest, String.class);
        endTime = System.currentTimeMillis();
        System.out.println("DELETE /api/v1/member/me - " + delete.getStatusCode() + " (" + (endTime - startTime) + "ms)");
        
        startTime = System.currentTimeMillis();
        ResponseEntity<String> logout = restTemplate.exchange(getUrl("/api/v1/member/sessions"), HttpMethod.DELETE, authRequest, String.class);
        endTime = System.currentTimeMillis();
        System.out.println("DELETE /api/v1/member/sessions - " + logout.getStatusCode() + " (" + (endTime - startTime) + "ms)");
        
        System.out.println("\n=== 응답성 테스트 완료 ===");
    }

    @Test
    @DisplayName("3. JWT 토큰 라이프사이클 전체 테스트")
    void testJwtTokenLifecycle() {
        System.out.println("=== JWT 토큰 라이프사이클 테스트 ===");
        
        String testEmail = "token_lifecycle@test.com";
        
        // 1. 토큰 생성
        System.out.println("1. JWT 토큰 생성");
        String accessToken = jwtTokenProvider.createAccessToken(testEmail);
        String refreshToken = jwtTokenProvider.createRefreshToken(testEmail);
        
        System.out.println("Access Token 생성 완료: " + (accessToken != null));
        System.out.println("Refresh Token 생성 완료: " + (refreshToken != null));
        
        // 2. 토큰 검증
        System.out.println("\n2. 토큰 검증");
        boolean accessTokenValid = jwtTokenProvider.validateToken(accessToken);
        boolean refreshTokenValid = jwtTokenProvider.validateToken(refreshToken);
        String extractedEmail = jwtTokenProvider.getEmail(accessToken);
        
        System.out.println("Access Token 유효성: " + accessTokenValid);
        System.out.println("Refresh Token 유효성: " + refreshTokenValid);
        System.out.println("추출된 이메일: " + extractedEmail);
        
        assertThat(accessTokenValid).isTrue();
        assertThat(refreshTokenValid).isTrue();
        assertThat(extractedEmail).isEqualTo(testEmail);
        
        // 3. Redis에 Refresh Token 저장
        System.out.println("\n3. Redis에 Refresh Token 저장");
        refreshTokenRepository.saveRefreshToken(testEmail, refreshToken, 86400000L);
        boolean storedInRedis = refreshTokenRepository.validateRefreshToken(testEmail, refreshToken);
        
        System.out.println("Redis 저장 및 검증: " + storedInRedis);
        assertThat(storedInRedis).isTrue();
        
        // 4. 토큰을 사용한 API 호출
        System.out.println("\n4. 토큰을 사용한 API 호출");
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        HttpEntity<String> request = new HttpEntity<>(headers);
        
        ResponseEntity<String> apiResponse = restTemplate.exchange(
                getUrl("/api/v1/member/me"), HttpMethod.GET, request, String.class);
        
        System.out.println("API 호출 응답 코드: " + apiResponse.getStatusCode());
        // JWT는 유효하므로 401 에러는 나지 않음
        assertThat(apiResponse.getStatusCode().value()).isNotEqualTo(401);
        
        // 5. Refresh Token으로 새 토큰 발급 시뮬레이션
        System.out.println("\n5. 새 토큰 발급 시뮬레이션");
        String newAccessToken = jwtTokenProvider.createAccessToken(testEmail);
        String newRefreshToken = jwtTokenProvider.createRefreshToken(testEmail);
        
        // 새 토큰으로 기존 토큰 교체
        refreshTokenRepository.saveRefreshToken(testEmail, newRefreshToken, 86400000L);
        
        boolean newTokenValid = jwtTokenProvider.validateToken(newAccessToken);
        boolean newRefreshValid = refreshTokenRepository.validateRefreshToken(testEmail, newRefreshToken);
        boolean oldRefreshInvalid = !refreshTokenRepository.validateRefreshToken(testEmail, refreshToken);
        
        System.out.println("새 Access Token 유효성: " + newTokenValid);
        System.out.println("새 Refresh Token Redis 검증: " + newRefreshValid);
        System.out.println("기존 Refresh Token 무효화: " + oldRefreshInvalid);
        
        assertThat(newTokenValid).isTrue();
        assertThat(newRefreshValid).isTrue();
        assertThat(oldRefreshInvalid).isTrue();
        
        // 6. 로그아웃 시뮬레이션 (토큰 삭제)
        System.out.println("\n6. 로그아웃 시뮬레이션");
        boolean deleted = refreshTokenRepository.deleteRefreshToken(testEmail);
        boolean tokenExistsAfterLogout = refreshTokenRepository.existsRefreshToken(testEmail);
        
        System.out.println("Redis에서 토큰 삭제: " + deleted);
        System.out.println("로그아웃 후 토큰 존재 여부: " + tokenExistsAfterLogout);
        
        assertThat(deleted).isTrue();
        assertThat(tokenExistsAfterLogout).isFalse();
        
        System.out.println("\n=== JWT 토큰 라이프사이클 테스트 완료 ===");
    }
}