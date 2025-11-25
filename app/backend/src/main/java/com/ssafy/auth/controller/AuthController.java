package com.ssafy.auth.controller;

import com.ssafy.auth.dto.LoginRequestDTO;
import com.ssafy.auth.dto.LoginResponseDTO;
import com.ssafy.auth.dto.LoginDataDTO;
import com.ssafy.auth.dto.UserInfoDTO;
import com.ssafy.auth.dto.TokenInfoDTO;
import com.ssafy.auth.service.AuthService;
import com.ssafy.common.jwt.JwtTokenProvider;
import com.ssafy.common.dto.response.ApiResponse;
import com.ssafy.common.util.CookieUtil;
import com.ssafy.user.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.Valid;

import java.util.Map;

/**
 * 인증 관련 REST API를 제공하는 컨트롤러
 * 
 * 이 컨트롤러는 카카오 OAuth2 기반 로그인과 JWT 토큰 관리 API를 제공합니다.
 * SecurityConfig에서 "/api/v1/auth/**" 경로는 인증 없이 접근 가능하도록 설정되어 있습니다.
 * 
 * 제공되는 API 엔드포인트:
 * 1. POST /api/v1/auth/login - 카카오 로그인 처리 및 JWT 토큰 발급
 * 2. POST /api/v1/auth/auth - Refresh Token으로 Access Token 재발급
 * 3. POST /api/v1/auth/signup - 회원가입 (현재는 카카오 로그인 안내만 제공)
 * 
 * API 사용 흐름:
 * 1. 클라이언트가 카카오 JavaScript SDK를 통해 로그인 후 Access Token을 받음
 * 2. /login API로 카카오 Access Token 전송
 * 3. 서버에서 카카오 Access Token으로 사용자 정보 조회 및 회원가입/로그인 처리
 * 4. 서버에서 JWT Access Token과 Refresh Token 발급
 * 5. Access Token 만료 시 /auth API로 새로운 토큰 발급
 * 6. 로그아웃 시 AuthController의 [DELETE] /api/v1/auth/sessions API로 Refresh Token 무효화
 * 
 * 에러 처리:
 * - 모든 예외는 GlobalExceptionHandler에서 일관성 있게 처리됩니다
 * - 클라이언트에게는 JSON 형태의 에러 응답이 반환됩니다
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {
    
    // 인증 관련 비즈니스 로직을 처리하는 서비스
    private final AuthService authService;
    // JWT 토큰 추출을 위한 컴포넌트
    private final JwtTokenProvider jwtTokenProvider;
    // 쿠키 처리를 위한 유틸리티
    private final CookieUtil cookieUtil;
    // 카카오 JavaScript App Key (환경변수에서 주입)
    @Value("${kakao.app-key}")
    private String kakaoAppKey;
    
    /**
     * 카카오 OAuth2 로그인 처리 및 JWT 토큰 발급 API
     * 
     * 프론트엔드에서 카카오 JavaScript SDK를 통해 로그인한 후 받은 Access Token을 사용하여
     * 사용자 인증을 처리하고 JWT 토큰을 발급합니다.
     * 
     * 요청 흐름:
     * 1. 프론트엔드에서 카카오 JavaScript SDK를 통해 로그인 수행
     * 2. 카카오에서 Access Token을 프론트엔드로 전달
     * 3. 프론트엔드에서 이 API에 카카오 Access Token 전송
     * 4. 서버에서 카카오 Access Token으로 카카오 API 호출하여 사용자 정보 조회
     * 5. 사용자 정보가 회원 테이블에 존재하지 않으면 자동 회원가입 처리
     * 6. JWT Access Token과 Refresh Token 발급하여 응답
     * 
     * @param loginRequest 카카오 Access Token을 담은 요청 객체
     * @return JWT 토큰 정보와 사용자 기본 정보를 담은 응답 객체
     * 
     * 요청 예시:
     * POST /api/v1/auth/login
     * {
     *   "accessToken": "AAAAAgNo9Yom7X..."
     * }
     * 
     * 응답 예시:
     * {
     *   "accessToken": "eyJhbGciOiJIUzI1NiIs...",
     *   "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
     *   "tokenType": "Bearer",
     *   "expiresIn": 3600,
     *   "email": "user@example.com",
     *   "nickname": "홍길동",
     *   "profileImageUrl": "https://k.kakaocdn.net/dn/abcd/image.jpg"
     * }
     */
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginDataDTO>> login(@Valid @RequestBody LoginRequestDTO loginRequest, HttpServletResponse response) {
        log.info("카카오 로그인 요청 받음: accessToken 길이 = {}", 
                loginRequest.getAccessToken() != null ? loginRequest.getAccessToken().length() : 0);
        
        try {
            // AuthService에서 카카오 로그인 처리 및 JWT 토큰 발급
            LoginResponseDTO loginResponse = authService.kakaoLogin(loginRequest);
            
            // JWT 토큰을 HttpOnly 쿠키로 설정
            cookieUtil.setAccessTokenCookie(response, loginResponse.getAccessToken());
            cookieUtil.setRefreshTokenCookie(response, loginResponse.getRefreshToken());
            
            // 명세서에 맞는 응답 형식으로 변환
            UserInfoDTO userInfo = UserInfoDTO.from(loginResponse);
            TokenInfoDTO tokenInfo = TokenInfoDTO.from(loginResponse);
            LoginDataDTO loginData = new LoginDataDTO(userInfo, tokenInfo);
            ApiResponse<LoginDataDTO> apiResponse = ApiResponse.success("로그인 성공", loginData);
            
            log.info("카카오 로그인 성공: email = {}, nickname = {}", 
                    loginResponse.getEmail(), loginResponse.getNickname());
            
            return ResponseEntity.ok(apiResponse);
            
        } catch (Exception e) {
            log.error("카카오 로그인 처리 실패: {}", e.getMessage(), e);
            throw e; // GlobalExceptionHandler에서 처리
        }
    }
    
    /**
     * Refresh Token을 이용한 Access Token 재발급 API
     * 
     * Access Token이 만료되었을 때 Refresh Token을 사용하여
     * 새로운 Access Token을 발급받습니다. 보안 강화를 위해
     * 새로운 Refresh Token도 함께 발급됩니다.
     * 
     * 사용 시나리오:
     * - 클라이언트에서 API 호출 시 401 Unauthorized 응답 받음
     * - Access Token 만료로 판단하여 이 API 호출
     * - 새로운 토큰으로 원래 API 재호출
     * 
     * @param refreshTokenRequest Refresh Token을 담은 요청 객체
     * @return 새로운 JWT 토큰 정보를 담은 응답 객체
     * 
     * 요청 예시:
     * POST /api/v1/auth/refresh
     * {
     *   "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
     * }
     * 
     * 응답 예시:
     * {
     *   "accessToken": "eyJhbGciOiJIUzI1NiIs...", // 새로운 Access Token
     *   "refreshToken": "eyJhbGciOiJIUzI1NiIs...", // 새로운 Refresh Token  
     *   "tokenType": "Bearer",
     *   "expiresIn": 3600,
     *   "email": "user@example.com",
     *   "nickname": "홍길동",
     *   "profileImageUrl": "https://k.kakaocdn.net/dn/abcd/image.jpg"
     * }
     */
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<Void>> refresh(HttpServletRequest request, HttpServletResponse response) {
        log.info("토큰 재발급 요청 받음");
        
        try {
            // 쿠키에서 Refresh Token 추출
            String refreshToken = cookieUtil.getRefreshToken(request);
            if (refreshToken == null) {
                throw new RuntimeException("Refresh Token이 없습니다.");
            }
            
            // AuthService에서 Refresh Token 검증 및 새 토큰 발급
            LoginResponseDTO loginResponse = authService.refreshAccessToken(refreshToken);
            
            // 새로운 토큰들을 쿠키로 설정
            cookieUtil.setAccessTokenCookie(response, loginResponse.getAccessToken());
            cookieUtil.setRefreshTokenCookie(response, loginResponse.getRefreshToken());
            
            // 명세서에 따른 응답
            ApiResponse<Void> apiResponse = ApiResponse.success("Access Token 재발급 성공");
            
            log.info("토큰 재발급 성공: email = {}", loginResponse.getEmail());
            return ResponseEntity.ok(apiResponse);
            
        } catch (Exception e) {
            log.error("토큰 재발급 실패: {}", e.getMessage(), e);
            throw e; // GlobalExceptionHandler에서 처리
        }
    }
    
    /**
     * 회원가입 API (임시 구현 - 실제로는 카카오 로그인만 지원)
     * 
     * API 명세서에는 있지만 실제로는 카카오 OAuth2 로그인만을 지원합니다.
     * 향후 일반 회원가입 기능이 추가될 경우를 대비한 엔드포인트입니다.
     * 
     * @return 회원가입 방식 안내 메시지
     */
    @PostMapping("/signup")
    public ResponseEntity<Map<String, String>> signup() {
        log.info("회원가입 요청 받음 - 카카오 로그인 안내");
        
        Map<String, String> response = Map.of(
            "message", "현재는 카카오 로그인을 통한 회원가입만 지원합니다.",
            "loginEndpoint", "/api/v1/auth/login"
        );
        
        return ResponseEntity.ok(response);
    }
    
    /**
     * 테스트용 토큰 발급 API
     * 
     * 카카오 로그인과 DB 연결이 구현되기 전까지 JWT 토큰 발급 기능을 테스트하기 위한 임시 엔드포인트입니다.
     * 실제 카카오 API 호출이나 DB 연동 없이 사용자 정보를 받아서 JWT 토큰을 발급합니다.
     * 
     * 테스트 가능한 기능:
     * - JWT Access Token과 Refresh Token 생성
     * - 토큰 서명 및 검증
     * - Redis에 Refresh Token 저장
     * - 토큰에 사용자 정보 페이로드 저장
     * 
     * 주의사항:
     * - 개발/테스트 목적으로만 사용하세요
     * - 실제 프로덕션 환경에서는 제거해야 합니다
     * - 카카오 로그인 구현 후 삭제 예정
     * 
     * @param testRequest 테스트용 사용자 정보 (이메일, 닉네임, 프로필 이미지 URL)
     * @return JWT 토큰 정보와 사용자 정보를 담은 응답 객체
     * 
     * 요청 예시:
     * POST /api/v1/auth/test-token
     * {
     *   "email": "test@example.com",
     *   "nickname": "테스트유저",
     *   "profileImageUrl": "https://example.com/profile.jpg"
     * }
     * 
     * 응답 예시:
     * {
     *   "accessToken": "eyJhbGciOiJIUzI1NiIs...",
     *   "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
     *   "tokenType": "Bearer",
     *   "expiresIn": 3600,
     *   "email": "test@example.com",
     *   "nickname": "테스트유저",
     *   "profileImageUrl": "https://example.com/profile.jpg"
     * }
     */
    @PostMapping("/test-token")
    public ResponseEntity<LoginResponseDTO> createTestToken(@Valid @RequestBody TestTokenRequest testRequest) {
        log.info("테스트용 토큰 발급 요청 받음: email = {}, nickname = {}", 
                testRequest.getEmail(), testRequest.getNickname());
        
        try {
            // AuthService의 테스트용 토큰 발급 메서드 호출
            LoginResponseDTO response = authService.createTestToken(
                testRequest.getEmail(),
                testRequest.getNickname(), 
                testRequest.getProfileImageUrl()
            );
            
            log.info("테스트용 토큰 발급 성공: email = {}, nickname = {}", 
                    response.getEmail(), response.getNickname());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("테스트용 토큰 발급 실패: {}", e.getMessage(), e);
            throw e; // GlobalExceptionHandler에서 처리
        }
    }

    /**
     * 토큰 재발급 요청을 위한 DTO 클래스
     * 
     * 클라이언트에서 Refresh Token을 전송할 때 사용합니다.
     */
    public static class RefreshTokenRequest {
        @NotBlank(message = "리프레시 토큰은 필수입니다")
        private String refreshToken;
        
        // 기본 생성자
        public RefreshTokenRequest() {}
        
        // 매개변수 생성자
        public RefreshTokenRequest(String refreshToken) {
            this.refreshToken = refreshToken;
        }
        
        // Getter
        public String getRefreshToken() {
            return refreshToken;
        }
        
        // Setter
        public void setRefreshToken(String refreshToken) {
            this.refreshToken = refreshToken;
        }
    }
    
    /**
     * 테스트용 토큰 발급 요청을 위한 DTO 클래스
     * 
     * 클라이언트에서 테스트용 사용자 정보를 전송할 때 사용합니다.
     * 카카오 로그인 구현 전까지 토큰 발급 테스트를 위해 임시로 사용됩니다.
     */
    public static class TestTokenRequest {
        @NotBlank(message = "이메일은 필수입니다")
        @Email(message = "올바른 이메일 형식이 아닙니다")
        private String email;
        
        @NotBlank(message = "닉네임은 필수입니다")
        @Size(min = 2, max = 20, message = "닉네임은 2자 이상 20자 이하여야 합니다")
        private String nickname;
        
        @Pattern(regexp = "^https?://.*\\.(jpg|jpeg|png|gif)$", message = "올바른 이미지 URL 형식이 아닙니다")
        private String profileImageUrl;
        
        // 기본 생성자
        public TestTokenRequest() {}
        
        // 매개변수 생성자
        public TestTokenRequest(String email, String nickname, String profileImageUrl) {
            this.email = email;
            this.nickname = nickname;
            this.profileImageUrl = profileImageUrl;
        }
        
        // Getter들
        public String getEmail() {
            return email;
        }
        
        public String getNickname() {
            return nickname;
        }
        
        public String getProfileImageUrl() {
            return profileImageUrl;
        }
        
        // Setter들
        public void setEmail(String email) {
            this.email = email;
        }
        
        public void setNickname(String nickname) {
            this.nickname = nickname;
        }
        
        public void setProfileImageUrl(String profileImageUrl) {
            this.profileImageUrl = profileImageUrl;
        }
    }
    
    /**
     * 프론트엔드용 카카오 JavaScript App Key 반환 API
     * 
     * 프론트엔드에서 카카오 SDK 초기화 시 필요한 JavaScript App Key를 반환합니다.
     * 환경변수로 관리되는 키를 안전하게 프론트엔드로 전달합니다.
     * 
     * @return 카카오 JavaScript App Key를 담은 응답 객체
     * 
     * 요청 예시:
     * GET /api/v1/auth/kakao-app-key
     * 
     * 응답 예시:
     * {
     *   "appKey": "xxxxxxxxxxx"
     * }
     */
    @GetMapping("/kakao-app-key")
    public ResponseEntity<Map<String, String>> getKakaoAppKey() {
        log.info("카카오 앱 키 요청 받음");
        
        Map<String, String> response = Map.of(
            "appKey", kakaoAppKey
        );
        
        return ResponseEntity.ok(response);
    }
    
    /**
     * 로그아웃 API
     * 
     * 현재 인증된 사용자의 Refresh Token을 Redis에서 삭제하고 
     * Access Token을 블랙리스트에 추가하여 해당 토큰들이 더 이상 사용될 수 없도록 합니다.
     * 
     * @param email JWT 토큰에서 추출한 현재 인증된 사용자 이메일
     * @param request HTTP 요청 (쿠키에서 토큰 추출)
     * @return 로그아웃 성공 메시지
     * 
     * 요청 예시:
     * DELETE /api/v1/auth/sessions
     * Cookie: accessToken=eyJhbGciOiJIUzI1NiIs...; refreshToken=...
     * 
     * 응답 예시:
     * {
     *   "success": true,
     *   "message": "로그아웃 완료"
     * }
     */
    @DeleteMapping("/sessions")
    public ResponseEntity<ApiResponse<Void>> logout(@AuthenticationPrincipal String email, HttpServletRequest request, HttpServletResponse response) {
        log.info("로그아웃 요청 받음: email = {}", email);
        
        try {
            // 쿠키에서 Access Token 추출
            String accessToken = cookieUtil.getAccessToken(request);
            
            // AuthService의 logout 메서드를 호출하여 Refresh Token 삭제 + Access Token 블랙리스트 추가
            boolean success = authService.logout(email, accessToken);
            
            if (success) {
                // 쿠키 삭제
                cookieUtil.clearAccessTokenCookie(response);
                cookieUtil.clearRefreshTokenCookie(response);
                
                log.info("로그아웃 성공: email = {}", email);
                ApiResponse<Void> apiResponse = ApiResponse.success("로그아웃 완료");
                return ResponseEntity.ok(apiResponse);
            } else {
                log.warn("로그아웃 처리 중 오류 발생: email = {}", email);
                throw new RuntimeException("로그아웃 처리에 실패했습니다.");
            }
            
        } catch (Exception e) {
            log.error("로그아웃 처리 실패: email = {}, error = {}", email, e.getMessage(), e);
            throw e;
        }
    }
    
}