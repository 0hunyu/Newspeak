package com.ssafy.auth;

import com.ssafy.BaseTest;
import com.ssafy.auth.dto.LoginRequestDTO;
import com.ssafy.auth.dto.LoginResponseDTO;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.*;
import org.springframework.test.context.ActiveProfiles;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

@ActiveProfiles("test")
@DisplayName("인증 컨트롤러 테스트")
public class AuthControllerTest extends BaseTest {

    @Test
    @DisplayName("1. 카카오 로그인 API 호출 - 유효하지 않은 토큰으로 400 에러 확인")
    void testKakaoLoginWithInvalidToken() {
        // Given
        LoginRequestDTO loginRequest = new LoginRequestDTO();
        loginRequest.setAccessToken("invalid_token");

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<LoginRequestDTO> request = new HttpEntity<>(loginRequest, headers);

        // When
        ResponseEntity<String> response = restTemplate.exchange(
                getUrl("/api/v1/auth/login"),
                HttpMethod.POST,
                request,
                String.class
        );

        // Then
        System.out.println("=== 카카오 로그인 실패 테스트 ===");
        System.out.println("응답 코드: " + response.getStatusCode());
        System.out.println("응답 내용: " + response.getBody());
        
        // 실제 카카오 서버에 요청하므로 에러가 발생할 것으로 예상
        assertThat(response.getStatusCode().is4xxClientError() || response.getStatusCode().is5xxServerError()).isTrue();
    }

    @Test
    @DisplayName("2. 회원가입 API - 카카오 로그인 안내 메시지 확인")
    void testSignupEndpoint() {
        // When
        ResponseEntity<Map> response = restTemplate.getForEntity(
                getUrl("/api/v1/auth/signup"),
                Map.class
        );

        // Then
        System.out.println("=== 회원가입 안내 테스트 ===");
        System.out.println("응답 코드: " + response.getStatusCode());
        System.out.println("응답 내용: " + response.getBody());
        
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).containsKey("message");
        assertThat(response.getBody().get("message")).isEqualTo("현재는 카카오 로그인을 통한 회원가입만 지원합니다.");
    }

    @Test
    @DisplayName("3. 토큰 재발급 API - 유효하지 않은 refresh token으로 에러 확인")
    void testRefreshTokenWithInvalidToken() {
        // Given
        Map<String, String> refreshRequest = Map.of("refreshToken", "invalid_refresh_token");
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, String>> request = new HttpEntity<>(refreshRequest, headers);

        // When
        ResponseEntity<String> response = restTemplate.exchange(
                getUrl("/api/v1/auth/refresh"),
                HttpMethod.POST,
                request,
                String.class
        );

        // Then
        System.out.println("=== 토큰 재발급 실패 테스트 ===");
        System.out.println("응답 코드: " + response.getStatusCode());
        System.out.println("응답 내용: " + response.getBody());
        
        assertThat(response.getStatusCode().is4xxClientError() || response.getStatusCode().is5xxServerError()).isTrue();
    }

    @Test
    @DisplayName("4. API 엔드포인트 존재 확인 - 모든 인증 관련 엔드포인트 체크")
    void testAuthEndpointsExist() {
        System.out.println("=== 인증 API 엔드포인트 존재 확인 ===");
        
        // 로그인 엔드포인트 (POST)
        LoginRequestDTO loginRequest = new LoginRequestDTO();
        loginRequest.setAccessToken("test");
        HttpEntity<LoginRequestDTO> loginEntity = new HttpEntity<>(loginRequest);
        
        ResponseEntity<String> loginResponse = restTemplate.exchange(
                getUrl("/api/v1/auth/login"),
                HttpMethod.POST,
                loginEntity,
                String.class
        );
        System.out.println("LOGIN 엔드포인트 응답: " + loginResponse.getStatusCode());
        assertThat(loginResponse.getStatusCode().value()).isNotEqualTo(404);
        
        // 회원가입 엔드포인트 (POST)
        ResponseEntity<String> signupResponse = restTemplate.postForEntity(
                getUrl("/api/v1/auth/signup"),
                null,
                String.class
        );
        System.out.println("SIGNUP 엔드포인트 응답: " + signupResponse.getStatusCode());
        assertThat(signupResponse.getStatusCode().value()).isNotEqualTo(404);
        
        // 토큰 재발급 엔드포인트 (POST)
        Map<String, String> refreshRequest = Map.of("refreshToken", "test");
        HttpEntity<Map<String, String>> refreshEntity = new HttpEntity<>(refreshRequest);
        
        ResponseEntity<String> refreshResponse = restTemplate.exchange(
                getUrl("/api/v1/auth/refresh"),
                HttpMethod.POST,
                refreshEntity,
                String.class
        );
        System.out.println("REFRESH 엔드포인트 응답: " + refreshResponse.getStatusCode());
        assertThat(refreshResponse.getStatusCode().value()).isNotEqualTo(404);
    }
}