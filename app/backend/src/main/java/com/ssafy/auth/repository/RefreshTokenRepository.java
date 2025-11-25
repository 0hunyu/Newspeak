package com.ssafy.auth.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Repository;

import java.util.concurrent.TimeUnit;

/**
 * Redis를 이용한 Refresh Token 저장소
 * 
 * JWT Refresh Token을 안전하게 저장하고 관리하기 위해 Redis를 사용합니다.
 * Redis는 메모리 기반의 Key-Value 저장소로 빠른 읽기/쓰기 성능을 제공하며,
 * TTL(Time To Live) 기능을 통해 토큰의 자동 만료를 지원합니다.
 * 
 * 주요 기능:
 * 1. Refresh Token 저장 (사용자 이메일을 키로 사용)
 * 2. Refresh Token 조회
 * 3. Refresh Token 삭제 (로그아웃 시)
 * 4. 토큰 유효성 검사
 * 5. 자동 만료 처리 (TTL 기능 활용)
 * 
 * Redis Key 구조: "refresh_token:{email}"
 * Redis Value: Refresh Token 문자열
 * TTL: Refresh Token 유효시간과 동일 (1달)
 */
@Repository
@RequiredArgsConstructor
public class RefreshTokenRepository {
    
    // Redis 템플릿: Redis 서버와의 통신을 위한 Spring Data Redis 컴포넌트
    private final RedisTemplate<String, Object> redisTemplate;
    
    // Redis Key의 접두사: 다른 데이터와 구분하기 위해 사용
    private static final String KEY_PREFIX = "refresh_token:";
    private static final String BLACKLIST_PREFIX = "blacklist_token:";
    
    /**
     * Refresh Token을 Redis에 저장합니다.
     * 
     * 사용자 이메일을 키로 하여 Refresh Token을 저장하고, 지정된 만료 시간을 설정합니다.
     * 동일한 사용자가 새로 로그인하면 기존 토큰은 덮어씌워집니다.
     * 
     * @param email 사용자 이메일 주소 (예: "user@example.com")
     * @param refreshToken 저장할 Refresh Token 문자열
     * @param expiration 토큰 만료 시간 (밀리초 단위)
     */
    public void saveRefreshToken(String email, String refreshToken, long expiration) {
        String key = KEY_PREFIX + email;
        
        // Redis에 토큰 저장 및 TTL 설정
        redisTemplate.opsForValue().set(key, refreshToken, expiration, TimeUnit.MILLISECONDS);
    }
    
    /**
     * 사용자 이메일로 저장된 Refresh Token을 조회합니다.
     * 
     * @param email 사용자 이메일 주소
     * @return 저장된 Refresh Token, 없거나 만료된 경우 null 반환
     */
    public String findRefreshToken(String email) {
        String key = KEY_PREFIX + email;
        Object token = redisTemplate.opsForValue().get(key);
        
        return token != null ? token.toString() : null;
    }
    
    /**
     * 저장된 Refresh Token을 삭제합니다.
     * 
     * 주로 다음과 같은 상황에서 사용됩니다:
     * - 사용자 로그아웃 시
     * - 보안상 이유로 토큰을 무효화할 때
     * - 새로운 토큰 발급 시 기존 토큰 제거
     * 
     * @param email 사용자 이메일 주소
     * @return 삭제 성공 시 true, 키가 존재하지 않으면 false
     */
    public boolean deleteRefreshToken(String email) {
        String key = KEY_PREFIX + email;
        return Boolean.TRUE.equals(redisTemplate.delete(key));
    }
    
    /**
     * 주어진 Refresh Token이 Redis에 저장된 토큰과 일치하는지 검증합니다.
     * 
     * 토큰 재발급 요청 시 클라이언트가 제공한 Refresh Token이
     * 서버에 저장된 토큰과 동일한지 확인하는 보안 검증 과정입니다.
     * 
     * @param email 사용자 이메일 주소
     * @param refreshToken 검증할 Refresh Token
     * @return 토큰이 일치하면 true, 그렇지 않으면 false
     */
    public boolean validateRefreshToken(String email, String refreshToken) {
        String storedToken = findRefreshToken(email);
        
        // 저장된 토큰이 있고, 제공된 토큰과 일치하는지 확인
        return storedToken != null && storedToken.equals(refreshToken);
    }
    
    /**
     * 특정 사용자의 Refresh Token이 Redis에 존재하는지 확인합니다.
     * 
     * @param email 사용자 이메일 주소
     * @return 토큰이 존재하면 true, 그렇지 않으면 false
     */
    public boolean existsRefreshToken(String email) {
        String key = KEY_PREFIX + email;
        return Boolean.TRUE.equals(redisTemplate.hasKey(key));
    }
    
    /**
     * 저장된 Refresh Token의 남은 만료 시간을 조회합니다.
     * 
     * @param email 사용자 이메일 주소
     * @return 남은 만료 시간 (초 단위), 키가 존재하지 않으면 -2, 만료시간이 없으면 -1
     */
    public long getTokenExpiration(String email) {
        String key = KEY_PREFIX + email;
        return redisTemplate.getExpire(key, TimeUnit.SECONDS);
    }
    
    /**
     * Access Token을 블랙리스트에 추가합니다.
     * 
     * 로그아웃 시 해당 토큰이 더 이상 사용되지 않도록 블랙리스트에 추가합니다.
     * 토큰의 만료 시간까지만 블랙리스트에 유지됩니다.
     * 
     * @param accessToken 블랙리스트에 추가할 Access Token
     * @param expiration 토큰 만료 시간 (밀리초 단위)
     * @throws RuntimeException Redis 연결 실패 시
     */
    public void addToBlacklist(String accessToken, long expiration) {
        try {
            String key = BLACKLIST_PREFIX + accessToken;
            // 토큰 만료 시간까지만 블랙리스트에 유지
            redisTemplate.opsForValue().set(key, "blacklisted", expiration, TimeUnit.MILLISECONDS);
        } catch (Exception e) {
            throw new RuntimeException("Unable to add token to blacklist - Redis connection failed", e);
        }
    }
    
    /**
     * Access Token이 블랙리스트에 있는지 확인합니다.
     * 
     * @param accessToken 확인할 Access Token
     * @return 블랙리스트에 있으면 true, 그렇지 않으면 false
     * @throws RuntimeException Redis 연결 실패 시
     */
    public boolean isBlacklisted(String accessToken) {
        try {
            String key = BLACKLIST_PREFIX + accessToken;
            return Boolean.TRUE.equals(redisTemplate.hasKey(key));
        } catch (Exception e) {
            // Redis 연결 실패 시 보안을 위해 토큰을 블랙리스트된 것으로 간주
            throw new RuntimeException("Unable to verify token blacklist status - Redis connection failed", e);
        }
    }
}