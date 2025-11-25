package com.ssafy.auth;

import com.ssafy.auth.dto.LoginRequestDTO;
import com.ssafy.auth.dto.LoginResponseDTO;
import com.ssafy.auth.repository.RefreshTokenRepository;
import com.ssafy.auth.service.AuthService;
import com.ssafy.common.jwt.JwtTokenProvider;
import com.ssafy.user.entity.User;
import com.ssafy.user.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("인증 서비스 단위 테스트")
public class AuthServiceUnitTest {

    @Mock
    private JwtTokenProvider jwtTokenProvider;
    
    @Mock
    private RefreshTokenRepository refreshTokenRepository;
    
    @Mock
    private RestTemplate restTemplate;
    
    @Mock
    private UserService userService;
    
    @InjectMocks
    private AuthService authService;
    
    private User mockUser;
    private Map<String, Object> mockKakaoUserInfo;
    
    @BeforeEach
    void setUp() {
        // JWT 설정값 주입
        ReflectionTestUtils.setField(authService, "kakaoUserInfoUrl", "https://kapi.kakao.com/v2/user/me");
        ReflectionTestUtils.setField(authService, "accessTokenValidTime", 3600000L);
        ReflectionTestUtils.setField(authService, "refreshTokenValidTime", 86400000L);
        
        // Mock 사용자 데이터 준비 (Builder 사용)
        mockUser = User.builder()
                .email("test@kakao.com")
                .nickname("테스트사용자")
                .profileImageUrl("https://test.com/profile.jpg")
                .isActive(true)
                .build();
        
        // ID와 날짜는 ReflectionTestUtils로 설정
        ReflectionTestUtils.setField(mockUser, "id", 1L);
        ReflectionTestUtils.setField(mockUser, "createdAt", LocalDateTime.now());
        ReflectionTestUtils.setField(mockUser, "updatedAt", LocalDateTime.now());
        
        // Mock 카카오 사용자 정보 준비
        mockKakaoUserInfo = new HashMap<>();
        mockKakaoUserInfo.put("id", 12345L);
        
        Map<String, Object> properties = new HashMap<>();
        properties.put("nickname", "테스트사용자");
        properties.put("profile_image", "https://test.com/profile.jpg");
        mockKakaoUserInfo.put("properties", properties);
        
        Map<String, Object> kakaoAccount = new HashMap<>();
        kakaoAccount.put("email", "test@kakao.com");
        mockKakaoUserInfo.put("kakao_account", kakaoAccount);
    }
    
    @Test
    @DisplayName("1. 카카오 사용자 정보 조회 성공 테스트")
    void testGetKakaoUserInfoSuccess() {
        // Given
        String accessToken = "valid_access_token";
        LoginRequestDTO loginRequest = new LoginRequestDTO();
        loginRequest.setAccessToken(accessToken);
        
        ResponseEntity<Map> kakaoResponse = new ResponseEntity<>(mockKakaoUserInfo, HttpStatus.OK);
        when(restTemplate.exchange(any(String.class), any(), any(), eq(Map.class)))
                .thenReturn(kakaoResponse);
        
        when(userService.getUserByEmail("test@kakao.com"))
                .thenReturn(mockUser);
        
        when(jwtTokenProvider.createAccessToken("test@kakao.com"))
                .thenReturn("mock_access_token");
        
        when(jwtTokenProvider.createRefreshToken("test@kakao.com"))
                .thenReturn("mock_refresh_token");
        
        // When
        LoginResponseDTO result = authService.kakaoLogin(loginRequest);
        
        // Then
        System.out.println("=== 카카오 로그인 성공 테스트 ===");
        System.out.println("Access Token: " + result.getAccessToken());
        System.out.println("Refresh Token: " + result.getRefreshToken());
        System.out.println("Email: " + result.getEmail());
        System.out.println("Nickname: " + result.getNickname());
        
        assertThat(result.getAccessToken()).isEqualTo("mock_access_token");
        assertThat(result.getRefreshToken()).isEqualTo("mock_refresh_token");
        assertThat(result.getEmail()).isEqualTo("test@kakao.com");
        assertThat(result.getNickname()).isEqualTo("테스트사용자");
        
        verify(refreshTokenRepository).saveRefreshToken(eq("test@kakao.com"), eq("mock_refresh_token"), anyLong());
    }
    
    @Test
    @DisplayName("2. 신규 사용자 자동 회원가입 테스트")
    void testNewUserAutoRegistration() {
        // Given
        String accessToken = "valid_access_token";
        LoginRequestDTO loginRequest = new LoginRequestDTO();
        loginRequest.setAccessToken(accessToken);
        
        ResponseEntity<Map> kakaoResponse = new ResponseEntity<>(mockKakaoUserInfo, HttpStatus.OK);
        when(restTemplate.exchange(any(String.class), any(), any(), eq(Map.class)))
                .thenReturn(kakaoResponse);
        
        // 기존 사용자 없음을 시뮬레이션
        when(userService.getUserByEmail("test@kakao.com"))
                .thenThrow(new RuntimeException("User not found"))
                .thenReturn(mockUser); // 두 번째 호출에서는 생성된 사용자 반환
        
        // 새 사용자 생성 Mock
        when(userService.createUser(eq("test@kakao.com"), eq("테스트사용자"), eq("https://test.com/profile.jpg")))
                .thenReturn(mockUser);
        
        when(jwtTokenProvider.createAccessToken("test@kakao.com"))
                .thenReturn("mock_access_token");
        
        when(jwtTokenProvider.createRefreshToken("test@kakao.com"))
                .thenReturn("mock_refresh_token");
        
        // When
        LoginResponseDTO result = authService.kakaoLogin(loginRequest);
        
        // Then
        System.out.println("=== 신규 사용자 회원가입 테스트 ===");
        System.out.println("새 사용자 생성됨 - Email: " + result.getEmail());
        System.out.println("Nickname: " + result.getNickname());
        
        assertThat(result.getEmail()).isEqualTo("test@kakao.com");
        verify(userService).createUser(eq("test@kakao.com"), eq("테스트사용자"), eq("https://test.com/profile.jpg"));
    }
    
    @Test
    @DisplayName("3. Refresh Token으로 새 Access Token 발급 테스트")
    void testRefreshAccessToken() {
        // Given
        String refreshToken = "valid_refresh_token";
        String email = "test@kakao.com";
        
        when(jwtTokenProvider.getEmail(refreshToken)).thenReturn(email);
        when(refreshTokenRepository.validateRefreshToken(email, refreshToken)).thenReturn(true);
        when(jwtTokenProvider.createAccessToken(email)).thenReturn("new_access_token");
        when(jwtTokenProvider.createRefreshToken(email)).thenReturn("new_refresh_token");
        when(userService.getUserByEmail(email)).thenReturn(mockUser);
        
        // When
        LoginResponseDTO result = authService.refreshAccessToken(refreshToken);
        
        // Then
        System.out.println("=== 토큰 재발급 테스트 ===");
        System.out.println("New Access Token: " + result.getAccessToken());
        System.out.println("New Refresh Token: " + result.getRefreshToken());
        
        assertThat(result.getAccessToken()).isEqualTo("new_access_token");
        assertThat(result.getRefreshToken()).isEqualTo("new_refresh_token");
        verify(refreshTokenRepository).saveRefreshToken(eq(email), eq("new_refresh_token"), anyLong());
    }
    
    @Test
    @DisplayName("4. 유효하지 않은 Refresh Token으로 재발급 실패 테스트")
    void testRefreshTokenFailure() {
        // Given
        String invalidRefreshToken = "invalid_refresh_token";
        String email = "test@kakao.com";
        
        when(jwtTokenProvider.getEmail(invalidRefreshToken)).thenReturn(email);
        when(refreshTokenRepository.validateRefreshToken(email, invalidRefreshToken)).thenReturn(false);
        
        // When & Then
        System.out.println("=== 유효하지 않은 Refresh Token 테스트 ===");
        assertThatThrownBy(() -> authService.refreshAccessToken(invalidRefreshToken))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("유효하지 않은 Refresh Token입니다.");
        
        verify(jwtTokenProvider, never()).createAccessToken(anyString());
    }
    
    @Test
    @DisplayName("5. 로그아웃 성공 테스트")
    void testLogoutSuccess() {
        // Given
        String email = "test@kakao.com";
        when(refreshTokenRepository.deleteRefreshToken(email)).thenReturn(true);
        
        // When
        boolean result = authService.logout(email);
        
        // Then
        System.out.println("=== 로그아웃 테스트 ===");
        System.out.println("로그아웃 성공: " + result);
        
        assertThat(result).isTrue();
        verify(refreshTokenRepository).deleteRefreshToken(email);
    }
    
    @Test
    @DisplayName("6. 카카오 API 호출 실패 테스트")
    void testKakaoApiFailure() {
        // Given
        String accessToken = "invalid_access_token";
        LoginRequestDTO loginRequest = new LoginRequestDTO();
        loginRequest.setAccessToken(accessToken);
        
        when(restTemplate.exchange(any(String.class), any(), any(), eq(Map.class)))
                .thenThrow(new RuntimeException("카카오 API 호출 실패"));
        
        // When & Then
        System.out.println("=== 카카오 API 호출 실패 테스트 ===");
        assertThatThrownBy(() -> authService.kakaoLogin(loginRequest))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("카카오 로그인 처리 실패");
        
        verify(userService, never()).getUserByEmail(anyString());
        verify(jwtTokenProvider, never()).createAccessToken(anyString());
    }
}