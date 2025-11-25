package com.ssafy.common.exception;

/**
 * Refresh Token이 만료되었을 때 발생하는 예외
 * 
 * 이 예외는 다음 상황에서 발생합니다:
 * - JWT Refresh Token의 유효기간이 만료된 경우
 * - Redis에 저장된 Refresh Token이 만료된 경우
 * - Refresh Token으로 새로운 Access Token 발급 시 토큰이 유효하지 않은 경우
 */
public class RefreshTokenExpiredException extends RuntimeException {
    
    /**
     * 기본 생성자
     */
    public RefreshTokenExpiredException() {
        super("만료된 Refresh Token 입니다.");
    }
    
    /**
     * 사용자 정의 메시지를 가진 생성자
     * 
     * @param message 예외 메시지
     */
    public RefreshTokenExpiredException(String message) {
        super(message);
    }
    
    /**
     * 사용자 정의 메시지와 원인을 가진 생성자
     * 
     * @param message 예외 메시지
     * @param cause 원인이 된 예외
     */
    public RefreshTokenExpiredException(String message, Throwable cause) {
        super(message, cause);
    }
}