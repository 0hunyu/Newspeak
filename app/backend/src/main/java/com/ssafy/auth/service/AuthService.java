package com.ssafy.auth.service;

import com.ssafy.auth.dto.LoginRequestDTO;
import com.ssafy.auth.dto.LoginResponseDTO;
import com.ssafy.auth.repository.RefreshTokenRepository;
import com.ssafy.common.exception.RefreshTokenExpiredException;
import com.ssafy.common.jwt.JwtTokenProvider;
import com.ssafy.user.entity.User;
import com.ssafy.user.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

/**
 * 인증 관련 비즈니스 로직을 처리하는 서비스 클래스
 * 
 * 이 서비스는 카카오 OAuth2 로그인과 JWT 토큰 관리를 담당합니다.
 * 주요 기능들:
 * 
 * 1. 카카오 OAuth2 인증 플로우
 *    - Authorization Code로 Access Token 요청
 *    - 카카오 API를 통한 사용자 정보 조회
 *    - 회원가입 또는 로그인 처리
 * 
 * 2. JWT 토큰 관리
 *    - Access Token 및 Refresh Token 발급
 *    - Refresh Token을 이용한 토큰 재발급
 *    - Redis를 통한 Refresh Token 저장 및 관리
 * 
 * 3. 로그아웃 처리
 *    - Redis에서 Refresh Token 삭제
 *    - 카카오 로그아웃 API 호출 (선택사항)
 * 
 * 인증 플로우:
 * 1. 클라이언트 → 카카오 로그인 페이지
 * 2. 카카오 → 클라이언트 (Authorization Code)
 * 3. 클라이언트 → 백엔드 (Authorization Code)
 * 4. 백엔드 → 카카오 API (Access Token 요청)
 * 5. 백엔드 → 카카오 API (사용자 정보 조회)
 * 6. 백엔드 → 클라이언트 (JWT 토큰 발급)
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {
    
    // JWT 토큰 생성 및 검증을 담당하는 컴포넌트
    private final JwtTokenProvider jwtTokenProvider;
    
    // Redis를 통한 Refresh Token 저장소
    private final RefreshTokenRepository refreshTokenRepository;
    
    // HTTP 요청을 위한 RestTemplate
    private final RestTemplate restTemplate;
    
    // 사용자 관리 서비스
    private final UserService userService;
    
    // 카카오 OAuth2 설정값들 (application.yml에서 주입)
    @Value("${kakao.client-id}")
    private String kakaoClientId;
    
    @Value("${kakao.client-secret}")
    private String kakaoClientSecret;
    
    @Value("${kakao.token-url:https://kauth.kakao.com/oauth/token}")
    private String kakaoTokenUrl;
    
    @Value("${kakao.user-info-url:https://kapi.kakao.com/v2/user/me}")
    private String kakaoUserInfoUrl;
    
    // JWT 토큰 유효시간 설정값들
    @Value("${jwt.access-token-validity:3600000}")
    private long accessTokenValidTime;
    
    @Value("${jwt.refresh-token-validity:86400000}")
    private long refreshTokenValidTime;
    
    /**
     * 카카오 로그인을 처리하고 JWT 토큰을 발급합니다.
     * 
     * 전체 인증 플로우를 담당하는 메인 메서드입니다:
     * 1. 프론트엔드에서 받은 카카오 Access Token으로 사용자 정보 조회
     * 2. 사용자 등록 또는 로그인 처리 (DB에 없으면 자동 가입)
     * 3. JWT Access Token 및 Refresh Token 발급
     * 4. Refresh Token을 Redis에 저장
     * 
     * @param loginRequest 프론트엔드에서 받은 카카오 Access Token을 담은 요청 객체
     * @return JWT 토큰과 사용자 정보를 담은 응답 객체
     * @throws RuntimeException 카카오 API 호출 실패 시
     */
    public LoginResponseDTO kakaoLogin(LoginRequestDTO loginRequest) {
        try {
            log.info("카카오 로그인 처리 시작");
            
            // 1. 프론트엔드에서 받은 카카오 Access Token으로 사용자 정보 조회
            Map<String, Object> userInfo = getKakaoUserInfo(loginRequest.getAccessToken());
            
            // 2. 사용자 정보에서 필요한 데이터 추출
            // 카카오 사용자 정보에서 닉네임 추출
            Map<String, Object> properties = (Map<String, Object>) userInfo.get("properties");
            String nickname = properties != null ? (String) properties.get("nickname") : "사용자님";
            
            // 카카오 사용자 정보에서 이메일 추출
            Map<String, Object> kakaoAccount = (Map<String, Object>) userInfo.get("kakao_account");
            String email = kakaoAccount != null ? (String) kakaoAccount.get("email") : null;
            
            // 프로필 이미지 URL 추출
            String profileImageUrl = properties != null ? (String) properties.get("profile_image") : null;
            
            if (email == null) {
                throw new RuntimeException("카카오에서 이메일 정보를 받을 수 없습니다.");
            }
            
            log.info("카카오 사용자 정보 조회 완료: email = {}, nickname = {}", email, nickname);
            
            // 3. 사용자 등록 또는 기존 사용자 확인
            User user = processUserRegistration(email, nickname, profileImageUrl);
            
            // 4. JWT 토큰 발급 (이메일을 subject로 사용)
            String accessToken = jwtTokenProvider.createAccessToken(email);
            String refreshToken = jwtTokenProvider.createRefreshToken(email);
            
            // 5. Refresh Token을 Redis에 저장
            refreshTokenRepository.saveRefreshToken(email, refreshToken, refreshTokenValidTime);
            
            log.info("카카오 로그인 처리 완료: email = {}", email);
            
            // 6. 응답 DTO 생성 및 반환
            return LoginResponseDTO.of(
                accessToken, 
                refreshToken, 
                accessTokenValidTime / 1000, // 초 단위로 변환
                email, 
                user.getNickname(),
                user.getProfileImageUrl()
            );
            
        } catch (RuntimeException e) {
            log.error("카카오 로그인 처리 중 오류 발생: {}", e.getMessage(), e);
            throw e; // RuntimeException을 그대로 전달하여 구체적인 메시지 유지
        } catch (Exception e) {
            log.error("카카오 로그인 처리 중 예상치 못한 오류 발생: {}", e.getMessage(), e);
            throw new RuntimeException("카카오 로그인 처리 실패", e);
        }
    }
    
    
    /**
     * 카카오 Access Token을 사용하여 사용자 정보를 조회합니다.
     * 
     * @param accessToken 카카오 Access Token
     * @return 카카오 사용자 정보 Map (id, properties 등 포함)
     * @throws RuntimeException 사용자 정보 조회 실패 시
     */
    private Map<String, Object> getKakaoUserInfo(String accessToken) {
        // HTTP 헤더에 Bearer 토큰 설정
        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Bearer " + accessToken);
        
        HttpEntity<?> request = new HttpEntity<>(headers);
        
        try {
            // 카카오 사용자 정보 API 호출
            ResponseEntity<Map> response = restTemplate.exchange(
                kakaoUserInfoUrl,
                HttpMethod.GET,
                request,
                Map.class
            );
            
            Map<String, Object> responseBody = response.getBody();
            if (responseBody != null) {
                log.info("카카오 사용자 정보 조회 성공: 사용자 ID = {}", responseBody.get("id"));
                return responseBody;
            } else {
                throw new RuntimeException("카카오 사용자 정보 응답이 비어있습니다.");
            }
            
        } catch (Exception e) {
            log.error("카카오 사용자 정보 조회 실패: {}", e.getMessage(), e);
            throw new RuntimeException("카카오 사용자 정보 조회 실패", e);
        }
    }
    
    /**
     * 사용자 등록 또는 기존 사용자 정보 업데이트를 처리합니다.
     * 
     * 데이터베이스에서 사용자를 조회하고, 없으면 자동으로 회원가입을 처리합니다.
     * 기존 사용자인 경우 닉네임이나 프로필 이미지 정보를 업데이트할 수 있습니다.
     * 
     * @param email 사용자 이메일 (식별자로 사용)
     * @param nickname 카카오 닉네임
     * @param profileImageUrl 카카오 프로필 이미지 URL
     * @return 등록되거나 조회된 사용자 정보
     */
    private User processUserRegistration(String email, String nickname, String profileImageUrl) {
        try {
            // 기존 사용자인지 확인
            try {
                User existingUser = userService.getUserByEmail(email);
                log.info("기존 사용자 로그인: email = {}", email);
                
                // 기존 사용자의 경우 닉네임이나 프로필 이미지가 변경되었는지 확인하고 업데이트
                boolean needsUpdate = false;
                
                if (!nickname.equals(existingUser.getNickname())) {
                    log.info("닉네임 변경 감지: {} -> {}", existingUser.getNickname(), nickname);
                    existingUser.updateNickname(nickname);
                    needsUpdate = true;
                }
                
                if (profileImageUrl != null && !profileImageUrl.equals(existingUser.getProfileImageUrl())) {
                    log.info("프로필 이미지 변경 감지");
                    existingUser.updateProfileImage(profileImageUrl);
                    needsUpdate = true;
                }
                
                if (needsUpdate) {
                    // UserService를 통해 정보 업데이트 (필요한 경우)
                    log.info("사용자 정보 업데이트 완료: email = {}", email);
                }
                
                return existingUser;
                
            } catch (RuntimeException e) {
                // 사용자가 존재하지 않으면 신규 회원가입 처리
                log.info("신규 사용자 회원가입 진행: email = {}, nickname = {}", email, nickname);
                
                User newUser = userService.createUser(email, nickname, profileImageUrl);
                log.info("신규 사용자 등록 완료: email = {}, id = {}", email, newUser.getId());
                
                return newUser;
            }
            
        } catch (Exception e) {
            log.error("사용자 등록/로그인 처리 중 오류 발생: email = {}, error = {}", email, e.getMessage(), e);
            throw new RuntimeException("사용자 처리 실패", e);
        }
    }
    
    /**
     * Refresh Token을 사용하여 새로운 Access Token을 발급합니다.
     * 
     * @param refreshToken 클라이언트가 제공한 Refresh Token
     * @return 새로운 Access Token을 담은 응답 객체
     * @throws RuntimeException Refresh Token이 유효하지 않을 경우
     */
    public LoginResponseDTO refreshAccessToken(String refreshToken) {
        try {
            // 1. Refresh Token에서 사용자 이메일 추출 및 검증
            String email;
            try {
                email = jwtTokenProvider.getEmail(refreshToken);
            } catch (Exception e) {
                // JWT 토큰 파싱 실패 시 만료된 토큰으로 판단
                throw new RefreshTokenExpiredException();
            }
            
            // 2. Redis에 저장된 토큰과 일치하는지 확인
            if (!refreshTokenRepository.validateRefreshToken(email, refreshToken)) {
                throw new RefreshTokenExpiredException();
            }
            
            // 3. 새로운 Access Token 발급
            String newAccessToken = jwtTokenProvider.createAccessToken(email);
            
            // 4. 새로운 Refresh Token 발급 (보안 강화를 위해)
            String newRefreshToken = jwtTokenProvider.createRefreshToken(email);
            
            // 5. 새로운 Refresh Token을 Redis에 저장 (기존 토큰 덮어쓰기)
            refreshTokenRepository.saveRefreshToken(email, newRefreshToken, refreshTokenValidTime);
            
            // 6. 사용자 정보 조회 (데이터베이스에서 조회)
            User user = userService.getUserByEmail(email);
            
            return LoginResponseDTO.of(
                newAccessToken,
                newRefreshToken,
                accessTokenValidTime / 1000,
                email,
                user.getNickname(),
                user.getProfileImageUrl()
            );
            
        } catch (RuntimeException e) {
            log.error("토큰 재발급 처리 중 오류 발생: {}", e.getMessage(), e);
            throw e; // RuntimeException을 그대로 전달하여 구체적인 메시지 유지
        } catch (Exception e) {
            log.error("토큰 재발급 처리 중 예상치 못한 오류 발생: {}", e.getMessage(), e);
            throw new RuntimeException("토큰 재발급 실패", e);
        }
    }
    
    /**
     * 로그아웃을 처리합니다. (Access Token 없이)
     * 
     * Redis에서 Refresh Token만 삭제합니다.
     * UserController의 기존 로그아웃 API와의 호환성을 위해 유지됩니다.
     * 
     * @param email 로그아웃할 사용자 이메일
     * @return 로그아웃 성공 여부
     */
    public boolean logout(String email) {
        return logout(email, null);
    }
    
    /**
     * 로그아웃을 처리합니다. (Access Token 포함)
     * 
     * Redis에서 Refresh Token을 삭제하고 Access Token을 블랙리스트에 추가하여
     * 해당 토큰들이 더 이상 사용될 수 없도록 합니다.
     * 
     * @param email 로그아웃할 사용자 이메일
     * @param accessToken 블랙리스트에 추가할 Access Token
     * @return 로그아웃 성공 여부
     */
    public boolean logout(String email, String accessToken) {
        try {
            // Redis에서 Refresh Token 삭제
            boolean deleted = refreshTokenRepository.deleteRefreshToken(email);
            
            // Access Token을 블랙리스트에 추가 (토큰 만료 시간까지)
            if (accessToken != null && !accessToken.trim().isEmpty()) {
                try {
                    // 토큰의 남은 만료 시간 계산
                    long remainingTime = jwtTokenProvider.getRemainingTime(accessToken);
                    if (remainingTime > 0) {
                        refreshTokenRepository.addToBlacklist(accessToken, remainingTime);
                        log.info("Access Token 블랙리스트 추가 완료: email = {}", email);
                    }
                } catch (Exception tokenException) {
                    log.error("Access Token 블랙리스트 추가 실패: {}", tokenException.getMessage());
                    throw new RuntimeException("로그아웃 처리 실패: 토큰을 무효화할 수 없습니다.", tokenException);
                }
            }
            
            if (deleted) {
                log.info("로그아웃 완료: email = {}", email);
            } else {
                log.warn("로그아웃 처리 시 토큰이 이미 존재하지 않음: email = {}", email);
            }
            
            return true; // 토큰이 없어도 로그아웃은 성공으로 처리
            
        } catch (Exception e) {
            log.error("로그아웃 처리 중 오류 발생: email = {}, error = {}", email, e.getMessage(), e);
            return false;
        }
    }
    
    /**
     * 테스트용 임시 토큰 발급 메서드
     * 
     * 카카오 로그인과 DB 연결이 구현되기 전까지 JWT 토큰 발급 기능을 테스트하기 위한 임시 메서드입니다.
     * 실제 카카오 API 호출이나 DB 연동 없이 하드코딩된 사용자 정보를 사용하여 토큰을 발급합니다.
     * 
     * 생성되는 토큰의 특징:
     * - 실제 JWT 토큰으로 서명과 만료시간이 포함됨
     * - Redis에 Refresh Token이 저장됨 
     * - JwtTokenProvider의 모든 기능을 실제로 테스트할 수 있음
     * 
     * 테스트 가능한 기능:
     * 1. JWT 토큰 생성 및 서명
     * 2. 토큰 유효성 검증
     * 3. 토큰에서 사용자 정보 추출
     * 4. Refresh Token으로 Access Token 재발급
     * 5. Redis 연동 (Refresh Token 저장/조회)
     * 
     * 주의사항:
     * - 이 메서드는 개발/테스트 목적으로만 사용해야 합니다
     * - 실제 프로덕션 환경에서는 사용하지 마세요
     * - 카카오 로그인과 DB 연결이 완료되면 제거해야 합니다
     * 
     * @param email 테스트용 사용자 이메일 (JWT 토큰의 subject로 사용됨)
     * @param nickname 테스트용 사용자 닉네임 (응답에 포함됨)
     * @param profileImageUrl 테스트용 프로필 이미지 URL (응답에 포함됨)
     * @return JWT 토큰과 사용자 정보를 담은 응답 객체
     * @throws RuntimeException 토큰 생성 실패 시
     */
    public LoginResponseDTO createTestToken(String email, String nickname, String profileImageUrl) {
        try {
            log.info("테스트용 토큰 발급 시작: email = {}, nickname = {}", email, nickname);
            
            // 입력값 검증
            if (email == null || email.trim().isEmpty()) {
                throw new IllegalArgumentException("이메일은 필수입니다.");
            }
            if (nickname == null || nickname.trim().isEmpty()) {
                throw new IllegalArgumentException("닉네임은 필수입니다.");
            }
            
            // 이메일 포맷 간단 검증 (실제로는 더 엄격한 검증 필요)
            if (!email.contains("@")) {
                throw new IllegalArgumentException("올바른 이메일 형식이 아닙니다.");
            }
            
            log.info("테스트용 사용자 정보 검증 완료: email = {}, nickname = {}", email, nickname);
            
            // JWT 토큰 발급 (실제 JwtTokenProvider 사용)
            String accessToken = jwtTokenProvider.createAccessToken(email);
            String refreshToken = jwtTokenProvider.createRefreshToken(email);
            
            // 토큰이 올바르게 생성되었는지 즉시 검증
            try {
                jwtTokenProvider.validateToken(accessToken);
                jwtTokenProvider.validateToken(refreshToken);
                
                // 토큰에서 이메일 추출해서 입력값과 일치하는지 확인
                String extractedEmail = jwtTokenProvider.getEmail(accessToken);
                if (!email.equals(extractedEmail)) {
                    throw new RuntimeException("토큰에서 추출한 이메일이 입력값과 다릅니다.");
                }
                
                log.info("토큰 생성 및 검증 완료: email = {}", email);
                
            } catch (Exception e) {
                log.error("생성된 토큰 검증 실패: {}", e.getMessage(), e);
                throw new RuntimeException("토큰 생성 후 검증 실패", e);
            }
            
            // Refresh Token을 Redis에 저장 (Redis 연결 실패시 예외 발생)
            try {
                refreshTokenRepository.saveRefreshToken(email, refreshToken, refreshTokenValidTime);
                log.info("Redis에 Refresh Token 저장 완료: email = {}", email);
                
                // 저장된 토큰이 올바르게 조회되는지 확인
                boolean isValid = refreshTokenRepository.validateRefreshToken(email, refreshToken);
                if (!isValid) {
                    throw new RuntimeException("Redis에서 토큰 검증 실패");
                } else {
                    log.info("Redis 토큰 검증 완료: email = {}", email);
                }
                
            } catch (Exception e) {
                log.error("Redis 연결 실패: {}", e.getMessage());
                throw new RuntimeException("Unable to connect to Redis", e);
            }
            
            log.info("테스트용 토큰 발급 완료: email = {}", email);
            
            // 응답 DTO 생성 및 반환
            return LoginResponseDTO.of(
                accessToken, 
                refreshToken, 
                accessTokenValidTime / 1000, // 초 단위로 변환
                email, 
                nickname,
                profileImageUrl
            );
            
        } catch (RuntimeException e) {
            log.error("테스트용 토큰 발급 실패: email = {}, error = {}", email, e.getMessage(), e);
            throw e; // RuntimeException을 그대로 전달하여 구체적인 메시지 유지
        } catch (Exception e) {
            log.error("테스트용 토큰 발급 실패: email = {}, error = {}", email, e.getMessage(), e);
            throw new RuntimeException("테스트용 토큰 발급 실패: " + e.getMessage(), e);
        }
    }
}