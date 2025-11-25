package com.ssafy.common.exception;

/**
 * 유효하지 않은 토큰과 관련된 예외
 * 
 * 다음 상황에서 발생합니다:
 * - 카카오 액세스 토큰이 유효하지 않음
 * - 리프레시 토큰이 만료되었거나 존재하지 않음
 * - 토큰 형식이 올바르지 않음
 */
public class InvalidTokenException extends RuntimeException {
    
    public InvalidTokenException(String message) {
        super(message);
    }
    
    public InvalidTokenException(String message, Throwable cause) {
        super(message, cause);
    }
    
    /**
     * 카카오 토큰 관련 예외를 위한 정적 팩토리 메서드
     */
    public static InvalidTokenException kakaoToken(String reason) {
        return new InvalidTokenException("카카오 토큰이 유효하지 않습니다: " + reason);
    }
    
    /**
     * 리프레시 토큰 관련 예외를 위한 정적 팩토리 메서드
     */
    public static InvalidTokenException refreshToken(String reason) {
        return new InvalidTokenException("리프레시 토큰이 유효하지 않습니다: " + reason);
    }
}