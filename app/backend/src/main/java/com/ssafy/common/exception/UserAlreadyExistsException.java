package com.ssafy.common.exception;

/**
 * 이미 존재하는 사용자로 인한 예외
 * 
 * 다음 상황에서 발생합니다:
 * - 이미 가입된 이메일로 재가입 시도
 * - 이미 존재하는 카카오 ID로 가입 시도
 */
public class UserAlreadyExistsException extends RuntimeException {
    
    public UserAlreadyExistsException(String message) {
        super(message);
    }
    
    public UserAlreadyExistsException(String message, Throwable cause) {
        super(message, cause);
    }
    
    /**
     * 이메일 중복에 대한 정적 팩토리 메서드
     */
    public static UserAlreadyExistsException byEmail(String email) {
        return new UserAlreadyExistsException("이미 가입된 이메일입니다: " + email);
    }
    
    /**
     * 카카오 ID 중복에 대한 정적 팩토리 메서드
     */
    public static UserAlreadyExistsException byKakaoId(String kakaoId) {
        return new UserAlreadyExistsException("이미 가입된 카카오 계정입니다: " + kakaoId);
    }
}