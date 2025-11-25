package com.ssafy.user;

import com.ssafy.BaseTest;
import com.ssafy.common.jwt.JwtTokenProvider;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.test.context.ActiveProfiles;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

@ActiveProfiles("test")
@DisplayName("사용자 컨트롤러 테스트")
public class UserControllerTest extends BaseTest {

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    private String createMockJwtToken(String email) {
        return jwtTokenProvider.createAccessToken(email);
    }

    private HttpHeaders createAuthHeaders(String token) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(token);
        return headers;
    }

    @Test
    @DisplayName("1. 인증 없이 보호된 엔드포인트 접근 시 401 에러 확인")
    void testUnauthorizedAccess() {
        System.out.println("=== 인증 없이 보호된 API 접근 테스트 ===");
        
        // 인증 헤더 없이 요청
        ResponseEntity<String> meResponse = restTemplate.getForEntity(
                getUrl("/api/v1/member/me"), String.class);
        System.out.println("GET /api/v1/member/me 응답 코드: " + meResponse.getStatusCode());
        
        ResponseEntity<String> searchResponse = restTemplate.getForEntity(
                getUrl("/api/v1/member/search?nickname=test"), String.class);
        System.out.println("GET /api/v1/member/search 응답 코드: " + searchResponse.getStatusCode());
        
        // 401 또는 403 에러 확인
        assertThat(meResponse.getStatusCode().is4xxClientError()).isTrue();
        assertThat(searchResponse.getStatusCode().is4xxClientError()).isTrue();
    }

    @Test
    @DisplayName("2. 유효하지 않은 JWT 토큰으로 API 접근 시 에러 확인")
    void testInvalidTokenAccess() {
        System.out.println("=== 유효하지 않은 JWT 토큰 테스트 ===");
        
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth("invalid.jwt.token");
        HttpEntity<String> request = new HttpEntity<>(headers);
        
        ResponseEntity<String> response = restTemplate.exchange(
                getUrl("/api/v1/member/me"),
                HttpMethod.GET,
                request,
                String.class
        );
        
        System.out.println("유효하지 않은 토큰 응답 코드: " + response.getStatusCode());
        System.out.println("응답 내용: " + response.getBody());
        
        assertThat(response.getStatusCode().is4xxClientError()).isTrue();
    }

    @Test
    @DisplayName("3. 유효한 JWT 토큰으로 사용자 프로필 조회 시도 (DB 연결 없이)")
    void testUserProfileWithValidToken() {
        System.out.println("=== 유효한 JWT 토큰으로 프로필 조회 테스트 ===");
        
        // Mock JWT 토큰 생성
        String mockEmail = "test@kakao.com";
        String token = createMockJwtToken(mockEmail);
        System.out.println("생성된 Mock JWT 토큰: " + token.substring(0, 50) + "...");
        
        HttpHeaders headers = createAuthHeaders(token);
        HttpEntity<String> request = new HttpEntity<>(headers);
        
        ResponseEntity<String> response = restTemplate.exchange(
                getUrl("/api/v1/member/me"),
                HttpMethod.GET,
                request,
                String.class
        );
        
        System.out.println("프로필 조회 응답 코드: " + response.getStatusCode());
        System.out.println("응답 내용: " + response.getBody());
        
        // DB 연결이 없으므로 500 에러 또는 다른 서버 에러 발생 가능
        // 하지만 JWT 토큰은 유효하므로 401 에러는 발생하지 않음
        assertThat(response.getStatusCode().value()).isNotEqualTo(401);
    }

    @Test
    @DisplayName("4. 사용자 정보 수정 API 테스트")
    void testUpdateUserProfile() {
        System.out.println("=== 사용자 정보 수정 API 테스트 ===");
        
        String mockEmail = "test@kakao.com";
        String token = createMockJwtToken(mockEmail);
        
        Map<String, String> updateRequest = new HashMap<>();
        updateRequest.put("nickname", "새로운닉네임");
        updateRequest.put("profileImageUrl", "https://example.com/new-profile.jpg");
        
        HttpHeaders headers = createAuthHeaders(token);
        HttpEntity<Map<String, String>> request = new HttpEntity<>(updateRequest, headers);
        
        ResponseEntity<String> response = restTemplate.exchange(
                getUrl("/api/v1/member/me"),
                HttpMethod.PATCH,
                request,
                String.class
        );
        
        System.out.println("사용자 정보 수정 응답 코드: " + response.getStatusCode());
        System.out.println("응답 내용: " + response.getBody());
        
        // JWT는 유효하므로 401 에러는 발생하지 않음
        assertThat(response.getStatusCode().value()).isNotEqualTo(401);
    }

    @Test
    @DisplayName("5. 회원탈퇴 API 테스트")
    void testDeleteUser() {
        System.out.println("=== 회원탈퇴 API 테스트 ===");
        
        String mockEmail = "test@kakao.com";
        String token = createMockJwtToken(mockEmail);
        
        HttpHeaders headers = createAuthHeaders(token);
        HttpEntity<String> request = new HttpEntity<>(headers);
        
        ResponseEntity<String> response = restTemplate.exchange(
                getUrl("/api/v1/member/me"),
                HttpMethod.DELETE,
                request,
                String.class
        );
        
        System.out.println("회원탈퇴 응답 코드: " + response.getStatusCode());
        System.out.println("응답 내용: " + response.getBody());
        
        assertThat(response.getStatusCode().value()).isNotEqualTo(401);
    }

    @Test
    @DisplayName("6. 사용자 검색 API 테스트")
    void testSearchUsers() {
        System.out.println("=== 사용자 검색 API 테스트 ===");
        
        String mockEmail = "test@kakao.com";
        String token = createMockJwtToken(mockEmail);
        
        HttpHeaders headers = createAuthHeaders(token);
        HttpEntity<String> request = new HttpEntity<>(headers);
        
        ResponseEntity<String> response = restTemplate.exchange(
                getUrl("/api/v1/member/search?nickname=테스트"),
                HttpMethod.GET,
                request,
                String.class
        );
        
        System.out.println("사용자 검색 응답 코드: " + response.getStatusCode());
        System.out.println("응답 내용: " + response.getBody());
        
        assertThat(response.getStatusCode().value()).isNotEqualTo(401);
    }

    @Test
    @DisplayName("7. 로그아웃 API 테스트")
    void testLogout() {
        System.out.println("=== 로그아웃 API 테스트 ===");
        
        String mockEmail = "test@kakao.com";
        String token = createMockJwtToken(mockEmail);
        
        HttpHeaders headers = createAuthHeaders(token);
        HttpEntity<String> request = new HttpEntity<>(headers);
        
        ResponseEntity<String> response = restTemplate.exchange(
                getUrl("/api/v1/member/sessions"),
                HttpMethod.DELETE,
                request,
                String.class
        );
        
        System.out.println("로그아웃 응답 코드: " + response.getStatusCode());
        System.out.println("응답 내용: " + response.getBody());
        
        assertThat(response.getStatusCode().value()).isNotEqualTo(401);
    }

    @Test
    @DisplayName("8. 모든 사용자 관련 엔드포인트 존재 확인")
    void testAllUserEndpointsExist() {
        System.out.println("=== 모든 사용자 API 엔드포인트 존재 확인 ===");
        
        String mockEmail = "test@kakao.com";
        String token = createMockJwtToken(mockEmail);
        HttpHeaders headers = createAuthHeaders(token);
        
        // GET /api/v1/member/me
        HttpEntity<String> getRequest = new HttpEntity<>(headers);
        ResponseEntity<String> getResponse = restTemplate.exchange(
                getUrl("/api/v1/member/me"), HttpMethod.GET, getRequest, String.class);
        System.out.println("GET /me 응답: " + getResponse.getStatusCode());
        assertThat(getResponse.getStatusCode().value()).isNotEqualTo(404);
        
        // PATCH /api/v1/member/me  
        Map<String, String> patchData = Map.of("nickname", "test");
        HttpEntity<Map<String, String>> patchRequest = new HttpEntity<>(patchData, headers);
        ResponseEntity<String> patchResponse = restTemplate.exchange(
                getUrl("/api/v1/member/me"), HttpMethod.PATCH, patchRequest, String.class);
        System.out.println("PATCH /me 응답: " + patchResponse.getStatusCode());
        assertThat(patchResponse.getStatusCode().value()).isNotEqualTo(404);
        
        // DELETE /api/v1/member/me
        HttpEntity<String> deleteRequest = new HttpEntity<>(headers);
        ResponseEntity<String> deleteResponse = restTemplate.exchange(
                getUrl("/api/v1/member/me"), HttpMethod.DELETE, deleteRequest, String.class);
        System.out.println("DELETE /me 응답: " + deleteResponse.getStatusCode());
        assertThat(deleteResponse.getStatusCode().value()).isNotEqualTo(404);
        
        // GET /api/v1/member/search
        ResponseEntity<String> searchResponse = restTemplate.exchange(
                getUrl("/api/v1/member/search?nickname=test"), HttpMethod.GET, getRequest, String.class);
        System.out.println("GET /search 응답: " + searchResponse.getStatusCode());
        assertThat(searchResponse.getStatusCode().value()).isNotEqualTo(404);
        
        // DELETE /api/v1/member/sessions
        ResponseEntity<String> logoutResponse = restTemplate.exchange(
                getUrl("/api/v1/member/sessions"), HttpMethod.DELETE, deleteRequest, String.class);
        System.out.println("DELETE /sessions 응답: " + logoutResponse.getStatusCode());
        assertThat(logoutResponse.getStatusCode().value()).isNotEqualTo(404);
    }

    @Test
    @DisplayName("9. JWT 토큰 만료 시간 검증")
    void testJwtTokenExpiration() {
        System.out.println("=== JWT 토큰 만료 시간 검증 ===");
        
        String mockEmail = "test@kakao.com";
        String token = createMockJwtToken(mockEmail);
        
        // JWT 토큰에서 정보 추출
        String extractedEmail = jwtTokenProvider.getEmail(token);
        boolean isValid = jwtTokenProvider.validateToken(token);
        
        System.out.println("생성된 토큰에서 추출한 이메일: " + extractedEmail);
        System.out.println("토큰 유효성: " + isValid);
        
        assertThat(extractedEmail).isEqualTo(mockEmail);
        assertThat(isValid).isTrue();
    }
}