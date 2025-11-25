package com.ssafy.common.jwt;

import com.ssafy.common.exception.JwtException;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Collections;
import java.util.Date;

/**
 * JWT 토큰의 생성, 검증, 파싱을 담당하는 핵심 컴포넌트
 * 
 * 이 클래스는 JWT 기반 인증 시스템의 핵심으로서 다음 기능들을 제공합니다:
 * 1. Access Token과 Refresh Token 생성
 * 2. 토큰의 유효성 검증 
 * 3. 토큰에서 사용자 정보 추출
 * 4. Spring Security Authentication 객체 생성
 * 5. HTTP 헤더에서 Bearer 토큰 추출
 * 
 * JWT 토큰 구조: Header.Payload.Signature
 * - Header: 토큰 타입과 해싱 알고리즘 정보
 * - Payload: 사용자 정보(subject), 발급시간(iat), 만료시간(exp) 등
 * - Signature: 토큰의 무결성을 보장하는 서명
 */
@Component
public class JwtTokenProvider {
    
    // JWT 서명에 사용되는 비밀 키 (HMAC SHA-256 알고리즘 사용)
    private final SecretKey secretKey;
    // Access Token 유효 시간 (기본값: 1시간 = 3,600,000ms)
    private final long accessTokenValidTime;
    // Refresh Token 유효 시간 (기본값: 1달 = 2,592,000,000ms)
    private final long refreshTokenValidTime;
    
    /**
     * JwtTokenProvider 생성자
     * application.yml에서 설정값을 주입받아 초기화합니다.
     * 
     * @param secret JWT 서명에 사용할 비밀 키 문자열 (최소 32바이트 권장)
     * @param accessTokenValidTime Access Token 유효 시간 (밀리초)
     * @param refreshTokenValidTime Refresh Token 유효 시간 (밀리초)
     */
    public JwtTokenProvider(
            @Value("${jwt.secret:mySecretKeyForJwtTokenGenerationAndValidation123456789}") String secret,
            @Value("${jwt.access-token-validity:3600000}") long accessTokenValidTime,
            @Value("${jwt.refresh-token-validity:2592000000}") long refreshTokenValidTime) {
        // 문자열을 바이트 배열로 변환하여 HMAC SHA-256 키 생성
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes());
        this.accessTokenValidTime = accessTokenValidTime;
        this.refreshTokenValidTime = refreshTokenValidTime;
    }
    
    /**
     * Access Token을 생성합니다.
     * 
     * Access Token은 API 요청 시 사용자 인증을 위해 사용되며,
     * 상대적으로 짧은 유효 시간(기본 1시간)을 가집니다.
     * 
     * @param email 토큰에 저장할 사용자 이메일 (subject 클레임에 저장됨)
     * @return 생성된 JWT Access Token 문자열
     */
    public String createAccessToken(String email) {
        Date now = new Date(); // 현재 시간
        Date expiration = new Date(now.getTime() + accessTokenValidTime); // 만료 시간 = 현재시간 + 유효시간
        
        return Jwts.builder()
                .subject(email)                                     // 사용자 이메일을 subject에 저장
                .issuedAt(now)                                     // 토큰 발급 시간
                .expiration(expiration)                            // 토큰 만료 시간
                .signWith(secretKey, SignatureAlgorithm.HS256)     // HMAC SHA-256으로 서명
                .compact();                                        // JWT 문자열로 압축
    }
    
    /**
     * Refresh Token을 생성합니다.
     * 
     * Refresh Token은 Access Token을 재발급받기 위해 사용되며,
     * 긴 유효 시간(기본 24시간)을 가집니다.
     * 
     * @param email 토큰에 저장할 사용자 이메일
     * @return 생성된 JWT Refresh Token 문자열
     */
    public String createRefreshToken(String email) {
        Date now = new Date();
        Date expiration = new Date(now.getTime() + refreshTokenValidTime);
        
        return Jwts.builder()
                .subject(email)
                .issuedAt(now)
                .expiration(expiration)
                .signWith(secretKey, SignatureAlgorithm.HS256)
                .compact();
    }
    
    /**
     * JWT 토큰으로부터 Spring Security Authentication 객체를 생성합니다.
     * 
     * 이 메서드는 유효한 JWT 토큰에서 사용자 정보를 추출하여
     * Spring Security가 인식할 수 있는 Authentication 객체로 변환합니다.
     * 
     * @param token 검증된 JWT 토큰 문자열
     * @return Spring Security Authentication 객체 (UsernamePasswordAuthenticationToken)
     */
    public Authentication getAuthentication(String token) {
        String email = getEmail(token); // 토큰에서 사용자 이메일 추출
        return new UsernamePasswordAuthenticationToken(
                email,                                                     // 사용자 이메일 (principal)
                "",                                                        // 비밀번호 (JWT에서는 사용하지 않음)
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER")) // 권한 리스트 (기본: USER 권한)
        );
    }
    
    /**
     * JWT 토큰에서 사용자 이메일을 추출합니다.
     * 
     * 토큰의 payload에 있는 subject 클레임에서 사용자 이메일을 가져옵니다.
     * 토큰이 유효하지 않으면 JwtException을 던집니다.
     * 
     * @param token JWT 토큰 문자열
     * @return 토큰에 저장된 사용자 이메일
     * @throws JwtException 토큰이 유효하지 않을 경우
     */
    public String getEmail(String token) {
        try {
            return Jwts.parser()                    // JWT 파서 생성
                    .verifyWith(secretKey)          // 서명 검증용 키 설정
                    .build()                        // 파서 빌드
                    .parseSignedClaims(token)       // 토큰 파싱 및 서명 검증
                    .getPayload()                   // payload(클레임) 추출
                    .getSubject();                  // subject 클레임에서 사용자 이메일 추출
        } catch (Exception e) {
            throw new JwtException("Invalid JWT token", e);
        }
    }
    
    /**
     * JWT 토큰의 유효성을 검증합니다.
     * 
     * 다음과 같은 검증을 수행합니다:
     * 1. 서명 검증 (토큰이 위변조되지 않았는지)
     * 2. 만료 시간 확인
     * 3. 토큰 형식 검증
     * 
     * @param token 검증할 JWT 토큰 문자열
     * @return 토큰이 유효하면 true, 그렇지 않으면 JwtException 발생
     * @throws JwtException 토큰이 유효하지 않을 경우 (만료, 서명 오류, 형식 오류 등)
     */
    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                    .verifyWith(secretKey)          // 서명 검증
                    .build()
                    .parseSignedClaims(token);      // 토큰 파싱 (서명, 만료시간 등 모든 검증 수행)
            return true;
        } catch (SecurityException | MalformedJwtException e) {
            throw new JwtException("Invalid JWT signature");           // 서명이 잘못됨
        } catch (ExpiredJwtException e) {
            throw new JwtException("Expired JWT token");               // 토큰 만료
        } catch (UnsupportedJwtException e) {
            throw new JwtException("Unsupported JWT token");           // 지원하지 않는 토큰 형식
        } catch (IllegalArgumentException e) {
            throw new JwtException("JWT token compact of handler are invalid"); // 토큰 형식 오류
        }
    }
    
    /**
     * HTTP Authorization 헤더에서 Bearer 토큰을 추출합니다.
     * 
     * "Bearer {token}" 형식의 헤더에서 실제 토큰 부분만을 추출합니다.
     * 예: "Bearer eyJhbGciOiJIUzI1NiIs..." → "eyJhbGciOiJIUzI1NiIs..."
     * 
     * @param bearerToken Authorization 헤더의 전체 값
     * @return 실제 JWT 토큰 문자열, Bearer로 시작하지 않으면 null 반환
     */
    public String resolveToken(String bearerToken) {
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7); // "Bearer " (7글자) 제거하고 토큰만 추출
        }
        return null;
    }
    
    /**
     * JWT 토큰의 남은 만료 시간을 계산합니다.
     * 
     * 토큰의 만료 시간에서 현재 시간을 빼서 남은 시간을 밀리초 단위로 반환합니다.
     * 이 메서드는 로그아웃 시 토큰을 블랙리스트에 추가할 때 사용됩니다.
     * 
     * @param token JWT 토큰 문자열
     * @return 남은 만료 시간 (밀리초), 이미 만료된 경우 0 반환
     * @throws JwtException 토큰이 유효하지 않을 경우
     */
    public long getRemainingTime(String token) {
        try {
            Date expiration = Jwts.parser()
                    .verifyWith(secretKey)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload()
                    .getExpiration();
            
            long currentTime = System.currentTimeMillis();
            long expirationTime = expiration.getTime();
            
            return Math.max(0, expirationTime - currentTime); // 음수가 되지 않도록 0과 비교
        } catch (Exception e) {
            throw new JwtException("Invalid JWT token", e);
        }
    }
}