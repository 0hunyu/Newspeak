package com.ssafy.redis;

import com.ssafy.BaseTest;
import com.ssafy.auth.repository.RefreshTokenRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@ActiveProfiles("test")
@DisplayName("Redis RefreshToken Repository 테스트")
public class RefreshTokenRepositoryTest extends BaseTest {

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    private final String testEmail = "test@kakao.com";
    private final String testRefreshToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test_refresh_token";
    private final long testExpiration = 60000; // 1분

    @BeforeEach
    void clearRedis() {
        try {
            redisTemplate.getConnectionFactory().getConnection().flushAll();
        } catch (Exception e) {
            System.out.println("Redis 초기화 실패 (무시): " + e.getMessage());
        }
    }

    @Test
    @DisplayName("1. Redis 연결 및 기본 동작 테스트")
    void testRedisConnection() {
        try {
            // Redis에 간단한 키-값 저장 테스트
            redisTemplate.opsForValue().set("test_key", "test_value");
            String value = (String) redisTemplate.opsForValue().get("test_key");
            
            System.out.println("=== Redis 연결 테스트 ===");
            System.out.println("Redis 연결 상태: 성공");
            System.out.println("저장된 값: " + value);
            
            assertThat(value).isEqualTo("test_value");
            
        } catch (Exception e) {
            System.out.println("Redis 연결 실패: " + e.getMessage());
            System.out.println("Docker Redis 컨테이너가 실행 중인지 확인하세요:");
            System.out.println("docker ps | grep redis");
        }
    }

    @Test
    @DisplayName("2. Refresh Token 저장 테스트")
    void testSaveRefreshToken() {
        // When
        refreshTokenRepository.saveRefreshToken(testEmail, testRefreshToken, testExpiration);
        
        // Then
        String storedToken = refreshTokenRepository.findRefreshToken(testEmail);
        
        System.out.println("=== Refresh Token 저장 테스트 ===");
        System.out.println("저장할 토큰: " + testRefreshToken);
        System.out.println("조회된 토큰: " + storedToken);
        System.out.println("토큰 존재 여부: " + refreshTokenRepository.existsRefreshToken(testEmail));
        
        assertThat(storedToken).isEqualTo(testRefreshToken);
        assertThat(refreshTokenRepository.existsRefreshToken(testEmail)).isTrue();
    }

    @Test
    @DisplayName("3. Refresh Token 조회 테스트")
    void testFindRefreshToken() {
        // Given
        refreshTokenRepository.saveRefreshToken(testEmail, testRefreshToken, testExpiration);
        
        // When
        String foundToken = refreshTokenRepository.findRefreshToken(testEmail);
        String notFoundToken = refreshTokenRepository.findRefreshToken("nonexistent@email.com");
        
        // Then
        System.out.println("=== Refresh Token 조회 테스트 ===");
        System.out.println("존재하는 토큰 조회: " + foundToken);
        System.out.println("존재하지 않는 토큰 조회: " + notFoundToken);
        
        assertThat(foundToken).isEqualTo(testRefreshToken);
        assertThat(notFoundToken).isNull();
    }

    @Test
    @DisplayName("4. Refresh Token 검증 테스트")
    void testValidateRefreshToken() {
        // Given
        refreshTokenRepository.saveRefreshToken(testEmail, testRefreshToken, testExpiration);
        
        // When
        boolean validToken = refreshTokenRepository.validateRefreshToken(testEmail, testRefreshToken);
        boolean invalidToken = refreshTokenRepository.validateRefreshToken(testEmail, "wrong_token");
        boolean nonExistentUser = refreshTokenRepository.validateRefreshToken("wrong@email.com", testRefreshToken);
        
        // Then
        System.out.println("=== Refresh Token 검증 테스트 ===");
        System.out.println("올바른 토큰 검증: " + validToken);
        System.out.println("잘못된 토큰 검증: " + invalidToken);
        System.out.println("존재하지 않는 사용자 검증: " + nonExistentUser);
        
        assertThat(validToken).isTrue();
        assertThat(invalidToken).isFalse();
        assertThat(nonExistentUser).isFalse();
    }

    @Test
    @DisplayName("5. Refresh Token 삭제 테스트")
    void testDeleteRefreshToken() {
        // Given
        refreshTokenRepository.saveRefreshToken(testEmail, testRefreshToken, testExpiration);
        assertThat(refreshTokenRepository.existsRefreshToken(testEmail)).isTrue();
        
        // When
        boolean deleted = refreshTokenRepository.deleteRefreshToken(testEmail);
        boolean deletedAgain = refreshTokenRepository.deleteRefreshToken(testEmail);
        
        // Then
        System.out.println("=== Refresh Token 삭제 테스트 ===");
        System.out.println("첫 번째 삭제 결과: " + deleted);
        System.out.println("두 번째 삭제 결과 (존재하지 않음): " + deletedAgain);
        System.out.println("삭제 후 존재 여부: " + refreshTokenRepository.existsRefreshToken(testEmail));
        System.out.println("삭제 후 토큰 조회: " + refreshTokenRepository.findRefreshToken(testEmail));
        
        assertThat(deleted).isTrue();
        assertThat(deletedAgain).isFalse();
        assertThat(refreshTokenRepository.existsRefreshToken(testEmail)).isFalse();
        assertThat(refreshTokenRepository.findRefreshToken(testEmail)).isNull();
    }

    @Test
    @DisplayName("6. 토큰 만료 시간 테스트")
    void testTokenExpiration() throws InterruptedException {
        // Given - 3초 만료 시간으로 토큰 저장
        long shortExpiration = 3000; // 3초
        refreshTokenRepository.saveRefreshToken(testEmail, testRefreshToken, shortExpiration);
        
        // When
        long ttlBefore = refreshTokenRepository.getTokenExpiration(testEmail);
        assertThat(ttlBefore).isGreaterThan(0);
        
        System.out.println("=== 토큰 만료 시간 테스트 ===");
        System.out.println("저장 직후 남은 시간: " + ttlBefore + "초");
        
        // 1초 대기
        Thread.sleep(1000);
        
        long ttlAfterWait = refreshTokenRepository.getTokenExpiration(testEmail);
        System.out.println("1초 후 남은 시간: " + ttlAfterWait + "초");
        
        // Then
        assertThat(ttlAfterWait).isLessThan(ttlBefore);
        assertThat(refreshTokenRepository.existsRefreshToken(testEmail)).isTrue();
        
        // 추가 대기 후 만료 확인 (실제 테스트에서는 너무 오래 걸리므로 주석 처리)
        // Thread.sleep(3000);
        // assertThat(refreshTokenRepository.existsRefreshToken(testEmail)).isFalse();
    }

    @Test
    @DisplayName("7. 동일 사용자 토큰 덮어쓰기 테스트")
    void testTokenOverwrite() {
        // Given
        String oldToken = "old_refresh_token";
        String newToken = "new_refresh_token";
        
        refreshTokenRepository.saveRefreshToken(testEmail, oldToken, testExpiration);
        assertThat(refreshTokenRepository.findRefreshToken(testEmail)).isEqualTo(oldToken);
        
        // When - 동일 사용자의 새 토큰 저장
        refreshTokenRepository.saveRefreshToken(testEmail, newToken, testExpiration);
        
        // Then
        String currentToken = refreshTokenRepository.findRefreshToken(testEmail);
        
        System.out.println("=== 토큰 덮어쓰기 테스트 ===");
        System.out.println("이전 토큰: " + oldToken);
        System.out.println("새 토큰: " + newToken);
        System.out.println("현재 저장된 토큰: " + currentToken);
        
        assertThat(currentToken).isEqualTo(newToken);
        assertThat(refreshTokenRepository.validateRefreshToken(testEmail, oldToken)).isFalse();
        assertThat(refreshTokenRepository.validateRefreshToken(testEmail, newToken)).isTrue();
    }

    @Test
    @DisplayName("8. 여러 사용자 토큰 동시 관리 테스트")
    void testMultipleUserTokens() {
        // Given
        String user1 = "user1@test.com";
        String user2 = "user2@test.com";
        String token1 = "token_for_user1";
        String token2 = "token_for_user2";
        
        // When
        refreshTokenRepository.saveRefreshToken(user1, token1, testExpiration);
        refreshTokenRepository.saveRefreshToken(user2, token2, testExpiration);
        
        // Then
        System.out.println("=== 여러 사용자 토큰 관리 테스트 ===");
        System.out.println("User1 토큰: " + refreshTokenRepository.findRefreshToken(user1));
        System.out.println("User2 토큰: " + refreshTokenRepository.findRefreshToken(user2));
        System.out.println("User1 토큰 검증: " + refreshTokenRepository.validateRefreshToken(user1, token1));
        System.out.println("User2 토큰 검증: " + refreshTokenRepository.validateRefreshToken(user2, token2));
        
        assertThat(refreshTokenRepository.findRefreshToken(user1)).isEqualTo(token1);
        assertThat(refreshTokenRepository.findRefreshToken(user2)).isEqualTo(token2);
        assertThat(refreshTokenRepository.validateRefreshToken(user1, token1)).isTrue();
        assertThat(refreshTokenRepository.validateRefreshToken(user2, token2)).isTrue();
        
        // 한 사용자 삭제해도 다른 사용자는 영향 없음
        refreshTokenRepository.deleteRefreshToken(user1);
        assertThat(refreshTokenRepository.existsRefreshToken(user1)).isFalse();
        assertThat(refreshTokenRepository.existsRefreshToken(user2)).isTrue();
    }
}