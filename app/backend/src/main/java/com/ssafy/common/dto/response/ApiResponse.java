package com.ssafy.common.dto.response;

/**
 * 표준 API 성공 응답 형식
 * 
 * @param <T> 응답 데이터 타입
 */
public class ApiResponse<T> {
    private boolean success;
    private String message;
    private T data;
    
    // 기본 생성자
    public ApiResponse() {}
    
    // 전체 필드 생성자
    public ApiResponse(boolean success, String message, T data) {
        this.success = success;
        this.message = message;
        this.data = data;
    }
    
    // 성공 응답 생성을 위한 정적 팩토리 메서드
    public static <T> ApiResponse<T> success(String message, T data) {
        return new ApiResponse<>(true, message, data);
    }
    
    // 데이터 없는 성공 응답 생성
    public static ApiResponse<Void> success(String message) {
        return new ApiResponse<>(true, message, null);
    }
    
    // 실패 응답 생성을 위한 정적 팩토리 메서드
    public static <T> ApiResponse<T> error(String message, T data) {
        return new ApiResponse<>(false, message, data);
    }
    
    // 데이터 없는 실패 응답 생성
    public static ApiResponse<Void> error(String message) {
        return new ApiResponse<>(false, message, null);
    }
    
    // Getter 메서드들
    public boolean isSuccess() {
        return success;
    }
    
    public String getMessage() {
        return message;
    }
    
    public T getData() {
        return data;
    }
    
    // Setter 메서드들
    public void setSuccess(boolean success) {
        this.success = success;
    }
    
    public void setMessage(String message) {
        this.message = message;
    }
    
    public void setData(T data) {
        this.data = data;
    }
}