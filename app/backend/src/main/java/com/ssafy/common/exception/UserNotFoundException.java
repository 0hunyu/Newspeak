package com.ssafy.common.exception;

/**
 * 사용자를 찾을 수 없을 때 발생하는 예외
 * 
 * 다음 상황에서 발생합니다:
 * - 존재하지 않는 이메일로 사용자 정보 조회 시
 * - 탈퇴한 사용자에 접근 시
 * - 잘못된 사용자 ID로 접근 시
 */
public class UserNotFoundException extends RuntimeException {
    
    public UserNotFoundException(String message) {
        super(message);
    }
    
    public UserNotFoundException(String message, Throwable cause) {
        super(message, cause);
    }
    
    /**
     * 이메일로 사용자를 찾을 수 없을 때 사용하는 정적 팩토리 메서드
     */
    public static UserNotFoundException byEmail(String email) {
        return new UserNotFoundException("사용자를 찾을 수 없습니다: " + email);
    }
    
    /**
     * ID로 사용자를 찾을 수 없을 때 사용하는 정적 팩토리 메서드
     */
    public static UserNotFoundException byId(Long id) {
        return new UserNotFoundException("사용자를 찾을 수 없습니다: ID " + id);
    }
}