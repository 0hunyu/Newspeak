package com.ssafy.common.exception;

/**
 * JWT 토큰 관련 예외를 처리하는 커스텀 예외 클래스
 * 
 * JWT 토큰의 생성, 파싱, 검증 과정에서 발생하는 모든 예외를 담당합니다.
 * RuntimeException을 상속받아 언체크드 예외로 처리되며,
 * GlobalExceptionHandler에서 이 예외를 캐치하여 적절한 HTTP 응답으로 변환합니다.
 * 
 * 사용 예시:
 * - 토큰이 만료된 경우: throw new JwtException("Expired JWT token");
 * - 토큰 서명이 잘못된 경우: throw new JwtException("Invalid JWT signature");
 * - 토큰 형식이 잘못된 경우: throw new JwtException("Malformed JWT token");
 */
public class JwtException extends RuntimeException {
    
    /**
     * 에러 메시지만을 받는 생성자
     * 
     * @param message JWT 관련 에러 메시지 (예: "Invalid JWT token", "Expired JWT token")
     */
    public JwtException(String message) {
        super(message);
    }
    
    /**
     * 에러 메시지와 원인 예외를 함께 받는 생성자
     * 
     * @param message JWT 관련 에러 메시지
     * @param cause 원인이 되는 예외 (예: ExpiredJwtException, MalformedJwtException 등)
     */
    public JwtException(String message, Throwable cause) {
        super(message, cause);
    }
}