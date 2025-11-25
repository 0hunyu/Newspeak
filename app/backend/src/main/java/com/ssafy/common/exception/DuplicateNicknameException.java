package com.ssafy.common.exception;

/**
 * 중복된 닉네임을 사용하려고 할 때 발생하는 예외
 * 
 * 다음 상황에서 발생합니다:
 * - 회원가입 시 이미 존재하는 닉네임 사용
 * - 닉네임 변경 시 이미 존재하는 닉네임으로 변경 시도
 */
public class DuplicateNicknameException extends RuntimeException {
    
    public DuplicateNicknameException(String message) {
        super(message);
    }
    
    public DuplicateNicknameException(String message, Throwable cause) {
        super(message, cause);
    }
    
    /**
     * 중복된 닉네임에 대한 정적 팩토리 메서드
     */
    public static DuplicateNicknameException of(String nickname) {
        return new DuplicateNicknameException("이미 사용 중인 닉네임입니다: " + nickname);
    }
}