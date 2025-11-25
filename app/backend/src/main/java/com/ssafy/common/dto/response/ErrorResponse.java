package com.ssafy.common.dto.response;

/**
 * 표준 API 에러 응답 형식
 */
public class ErrorResponse {
    private boolean success;
    private String message;
    private ErrorDetail error;
    
    // 기본 생성자
    public ErrorResponse() {}
    
    // 전체 필드 생성자
    public ErrorResponse(boolean success, String message, ErrorDetail error) {
        this.success = success;
        this.message = message;
        this.error = error;
    }
    
    // 에러 응답 생성을 위한 정적 팩토리 메서드
    public static ErrorResponse error(String message, String code) {
        return new ErrorResponse(false, message, new ErrorDetail(code));
    }
    
    // 필드가 있는 에러 응답 생성
    public static ErrorResponse error(String message, String code, String field) {
        return new ErrorResponse(false, message, new ErrorDetail(code, field));
    }
    
    // Getter 메서드들
    public boolean isSuccess() {
        return success;
    }
    
    public String getMessage() {
        return message;
    }
    
    public ErrorDetail getError() {
        return error;
    }
    
    // Setter 메서드들
    public void setSuccess(boolean success) {
        this.success = success;
    }
    
    public void setMessage(String message) {
        this.message = message;
    }
    
    public void setError(ErrorDetail error) {
        this.error = error;
    }
    
    /**
     * 에러 상세 정보를 담는 내부 클래스
     */
    public static class ErrorDetail {
        private String code;
        private String field;
        
        public ErrorDetail() {}
        
        public ErrorDetail(String code) {
            this.code = code;
        }
        
        public ErrorDetail(String code, String field) {
            this.code = code;
            this.field = field;
        }
        
        public String getCode() {
            return code;
        }
        
        public void setCode(String code) {
            this.code = code;
        }
        
        public String getField() {
            return field;
        }
        
        public void setField(String field) {
            this.field = field;
        }
    }
}