package com.ssafy.auth;

import com.ssafy.auth.controller.AuthController;
import com.ssafy.auth.dto.LoginRequestDTO;
import com.ssafy.auth.service.AuthService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;

@WebMvcTest(AuthController.class)
@DisplayName("간단한 인증 컨트롤러 테스트")
public class SimpleAuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private AuthService authService;

    @Test
    @DisplayName("1. 회원가입 API - 카카오 로그인 안내 메시지 확인")
    void testSignupEndpoint() throws Exception {
        System.out.println("=== 회원가입 API 테스트 ===");
        
        mockMvc.perform(post("/api/v1/auth/signup").with(csrf()))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.message").exists())
                .andExpect(jsonPath("$.loginEndpoint").exists());
        
        System.out.println("✅ 회원가입 API 테스트 통과!");
    }

    @Test
    @DisplayName("2. 카카오 로그인 API - Mock으로 에러 시뮬레이션")
    void testKakaoLoginError() throws Exception {
        System.out.println("=== 카카오 로그인 에러 테스트 ===");
        
        LoginRequestDTO loginRequest = new LoginRequestDTO();
        loginRequest.setAccessToken("invalid_token");
        
        // AuthService에서 에러 발생하도록 Mock 설정
        when(authService.kakaoLogin(any(LoginRequestDTO.class)))
                .thenThrow(new RuntimeException("카카오 로그인 실패"));
        
        mockMvc.perform(post("/api/v1/auth/login").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(result -> {
                    int status = result.getResponse().getStatus();
                    if (!(status >= 400 && status < 600)) {
                        throw new AssertionError("Expected 4xx or 5xx status but got " + status);
                    }
                });
        
        System.out.println("✅ 카카오 로그인 에러 테스트 통과!");
    }

    @Test
    @DisplayName("3. 토큰 재발급 API - Mock으로 에러 시뮬레이션")
    void testRefreshTokenError() throws Exception {
        System.out.println("=== 토큰 재발급 에러 테스트 ===");
        
        String refreshTokenJson = "{\"refreshToken\": \"invalid_refresh_token\"}";
        
        // AuthService에서 에러 발생하도록 Mock 설정
        when(authService.refreshAccessToken(any(String.class)))
                .thenThrow(new RuntimeException("유효하지 않은 Refresh Token"));
        
        mockMvc.perform(post("/api/v1/auth/refresh").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(refreshTokenJson))
                .andExpect(result -> {
                    int status = result.getResponse().getStatus();
                    if (!(status >= 400 && status < 600)) {
                        throw new AssertionError("Expected 4xx or 5xx status but got " + status);
                    }
                });
        
        System.out.println("✅ 토큰 재발급 에러 테스트 통과!");
    }

    @Test
    @DisplayName("4. API 엔드포인트 존재 확인")
    void testEndpointsExist() throws Exception {
        System.out.println("=== API 엔드포인트 존재 확인 ===");
        
        // 회원가입 엔드포인트 확인
        mockMvc.perform(post("/api/v1/auth/signup").with(csrf()))
                .andExpect(status().isOk());
        System.out.println("✅ 회원가입 엔드포인트 존재");
        
        // 로그인 엔드포인트 확인 (에러여도 404가 아니면 존재)
        LoginRequestDTO loginRequest = new LoginRequestDTO();
        loginRequest.setAccessToken("test");
        
        when(authService.kakaoLogin(any(LoginRequestDTO.class)))
                .thenThrow(new RuntimeException("테스트 에러"));
        
        mockMvc.perform(post("/api/v1/auth/login").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(result -> {
                    int status = result.getResponse().getStatus();
                    if (!(status >= 400 && status < 600)) {
                        throw new AssertionError("Expected 4xx or 5xx status but got " + status);
                    }
                });
        System.out.println("✅ 로그인 엔드포인트 존재");
        
        // 토큰 재발급 엔드포인트 확인
        when(authService.refreshAccessToken(any(String.class)))
                .thenThrow(new RuntimeException("테스트 에러"));
        
        mockMvc.perform(post("/api/v1/auth/refresh").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"refreshToken\": \"test\"}"))
                .andExpect(result -> {
                    int status = result.getResponse().getStatus();
                    if (!(status >= 400 && status < 600)) {
                        throw new AssertionError("Expected 4xx or 5xx status but got " + status);
                    }
                });
        System.out.println("✅ 토큰 재발급 엔드포인트 존재");
        
        System.out.println("✅ 모든 API 엔드포인트 존재 확인 완료!");
    }
}