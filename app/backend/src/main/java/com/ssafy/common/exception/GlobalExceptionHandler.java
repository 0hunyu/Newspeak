package com.ssafy.common.exception;

import com.ssafy.common.dto.response.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.validation.FieldError;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 애플리케이션 전역의 예외를 처리하는 글로벌 예외 핸들러
 * 
 * @RestControllerAdvice 어노테이션을 통해 모든 컨트롤러에서 발생하는 예외를
 * 한 곳에서 일관성 있게 처리합니다.
 * 
 * 주요 기능:
 * 1. JWT 관련 예외 처리 (토큰 만료, 유효하지 않은 토큰 등)
 * 2. Spring Security 인증/인가 예외 처리
 * 3. 일반적인 예외 처리 (500 Internal Server Error)
 * 4. 일관된 JSON 에러 응답 형식 제공
 * 
 * 에러 응답 형식:
 * {
 *   "timestamp": "2024-01-01T10:00:00",
 *   "status": 401,
 *   "error": "Unauthorized",
 *   "message": "Invalid JWT token",
 *   "errorCode": "JWT_ERROR"
 * }
 */
@RestControllerAdvice  // 전역 예외 처리를 위한 어노테이션
public class GlobalExceptionHandler {
    
    /**
     * JWT 관련 예외를 처리합니다.
     * 
     * JwtTokenProvider에서 토큰 검증 과정에서 발생하는 모든 예외를 처리합니다.
     * - 토큰 만료 (Expired JWT token)
     * - 유효하지 않은 서명 (Invalid JWT signature)  
     * - 잘못된 토큰 형식 (Malformed JWT token)
     * 
     * @param e 발생한 JWT 예외
     * @return HTTP 401 Unauthorized 응답과 에러 메시지
     */
    @ExceptionHandler(JwtException.class)
    public ResponseEntity<Map<String, Object>> handleJwtException(JwtException e) {
        return createErrorResponse(HttpStatus.UNAUTHORIZED, e.getMessage(), "JWT_ERROR");
    }
    
    /**
     * Spring Security의 일반적인 인증 예외를 처리합니다.
     * 
     * 사용자 인증이 실패했을 때 발생하는 예외들을 처리합니다.
     * - 잘못된 사용자명/비밀번호
     * - 계정 비활성화
     * - 기타 인증 실패 상황
     * 
     * @param e 발생한 인증 예외
     * @return HTTP 401 Unauthorized 응답과 인증 실패 메시지
     */
    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<Map<String, Object>> handleAuthenticationException(AuthenticationException e) {
        return createErrorResponse(HttpStatus.UNAUTHORIZED, "Authentication failed", "AUTHENTICATION_ERROR");
    }
    
    /**
     * Spring Security의 접근 거부 예외를 처리합니다.
     * 
     * 인증은 성공했지만 해당 리소스에 접근할 권한이 없을 때 발생합니다.
     * - ROLE_ADMIN만 접근 가능한 API에 ROLE_USER가 접근
     * - 특정 권한이 필요한 기능에 권한 없이 접근
     * 
     * @param e 발생한 접근 거부 예외
     * @return HTTP 403 Forbidden 응답과 접근 거부 메시지
     */
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, Object>> handleAccessDeniedException(AccessDeniedException e) {
        return createErrorResponse(HttpStatus.FORBIDDEN, "Access denied", "ACCESS_DENIED");
    }
    
    /**
     * Bean Validation 실패 시 발생하는 예외를 처리합니다.
     * 
     * @Valid 어노테이션이 붙은 객체의 유효성 검증이 실패했을 때 발생합니다.
     * 각 필드별로 발생한 모든 유효성 검증 오류를 수집하여 클라이언트에게 반환합니다.
     * 
     * @param e 유효성 검증 실패 예외
     * @return HTTP 400 Bad Request 응답과 필드별 에러 메시지
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationException(MethodArgumentNotValidException e) {
        Map<String, String> fieldErrors = e.getBindingResult()
                .getFieldErrors()
                .stream()
                .collect(Collectors.toMap(
                        FieldError::getField,
                        FieldError::getDefaultMessage,
                        (existing, replacement) -> existing // 중복 키가 있을 경우 기존 값 유지
                ));
        
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());
        errorResponse.put("status", HttpStatus.BAD_REQUEST.value());
        errorResponse.put("error", "Validation Failed");
        errorResponse.put("message", "입력값이 올바르지 않습니다");
        errorResponse.put("errorCode", "VALIDATION_ERROR");
        errorResponse.put("fieldErrors", fieldErrors);
        
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
    }
    
    /**
     * 사용자를 찾을 수 없을 때 발생하는 예외를 처리합니다.
     * 
     * @param e 사용자 없음 예외
     * @return HTTP 404 Not Found 응답과 에러 메시지
     */
    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleUserNotFoundException(UserNotFoundException e) {
        return createErrorResponse(HttpStatus.NOT_FOUND, e.getMessage(), "USER_NOT_FOUND");
    }
    
    /**
     * 중복된 닉네임 사용 시 발생하는 예외를 처리합니다.
     * 
     * @param e 닉네임 중복 예외
     * @return HTTP 409 Conflict 응답과 에러 메시지
     */
    @ExceptionHandler(DuplicateNicknameException.class)
    public ResponseEntity<Map<String, Object>> handleDuplicateNicknameException(DuplicateNicknameException e) {
        return createErrorResponse(HttpStatus.CONFLICT, e.getMessage(), "DUPLICATE_NICKNAME");
    }
    
    /**
     * 유효하지 않은 토큰 관련 예외를 처리합니다.
     * 
     * @param e 토큰 유효성 예외
     * @return HTTP 401 Unauthorized 응답과 에러 메시지
     */
    @ExceptionHandler(InvalidTokenException.class)
    public ResponseEntity<Map<String, Object>> handleInvalidTokenException(InvalidTokenException e) {
        return createErrorResponse(HttpStatus.UNAUTHORIZED, e.getMessage(), "INVALID_TOKEN");
    }
    
    /**
     * 이미 존재하는 사용자로 인한 예외를 처리합니다.
     * 
     * @param e 사용자 중복 예외
     * @return HTTP 409 Conflict 응답과 에러 메시지
     */
    @ExceptionHandler(UserAlreadyExistsException.class)
    public ResponseEntity<Map<String, Object>> handleUserAlreadyExistsException(UserAlreadyExistsException e) {
        return createErrorResponse(HttpStatus.CONFLICT, e.getMessage(), "USER_ALREADY_EXISTS");
    }
    
    /**
     * Refresh Token이 만료되었을 때 발생하는 예외를 처리합니다.
     * 
     * @param e Refresh Token 만료 예외
     * @return HTTP 401 Unauthorized 응답과 에러 메시지
     */
    @ExceptionHandler(RefreshTokenExpiredException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleRefreshTokenExpiredException(RefreshTokenExpiredException e) {
        Map<String, String> errorData = new HashMap<>();
        errorData.put("errorCode", "REFRESH_TOKEN_EXPIRED");
        
        ApiResponse<Map<String, String>> response = ApiResponse.error(e.getMessage(), errorData);
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
    }
    
    /**
     * RuntimeException을 처리합니다.
     * 
     * 서비스 계층에서 발생하는 비즈니스 로직 오류나 시스템 오류를 처리합니다.
     * 실제 오류 메시지를 클라이언트에게 전달합니다.
     * 
     * @param e 발생한 RuntimeException
     * @return HTTP 400 Bad Request 응답과 실제 에러 메시지
     */
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException e) {
        return createErrorResponse(HttpStatus.BAD_REQUEST, e.getMessage(), "RUNTIME_ERROR");
    }
    
    /**
     * 위에서 처리되지 않은 모든 예외를 처리하는 최종 예외 핸들러입니다.
     * 
     * 예상하지 못한 시스템 오류나 프로그래밍 오류 등을 포괄적으로 처리합니다.
     * 실제 에러 내용은 로그에 기록하고, 클라이언트에는 일반적인 메시지만 반환하여
     * 시스템 내부 정보 노출을 방지합니다.
     * 
     * @param e 발생한 일반 예외
     * @return HTTP 500 Internal Server Error 응답과 일반 에러 메시지
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneralException(Exception e) {
        // 실제 운영 환경에서는 e.printStackTrace() 대신 로깅 프레임워크 사용 권장
        e.printStackTrace(); // 개발 중 디버깅을 위한 스택 트레이스 출력
        return createErrorResponse(HttpStatus.INTERNAL_SERVER_ERROR, "Internal server error", "INTERNAL_ERROR");
    }
    
    /**
     * 일관된 형식의 에러 응답을 생성하는 헬퍼 메서드입니다.
     * 
     * 모든 예외 핸들러에서 동일한 형식의 JSON 응답을 생성하기 위해 사용됩니다.
     * 이렇게 하면 프론트엔드에서 에러 응답을 일관성 있게 처리할 수 있습니다.
     * 
     * @param status HTTP 상태 코드 (예: HttpStatus.UNAUTHORIZED, HttpStatus.FORBIDDEN)
     * @param message 클라이언트에게 전달할 에러 메시지
     * @param errorCode 에러를 구분하기 위한 커스텀 에러 코드
     * @return 에러 정보가 포함된 ResponseEntity 객체
     */
    private ResponseEntity<Map<String, Object>> createErrorResponse(HttpStatus status, String message, String errorCode) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("timestamp", LocalDateTime.now());    // 에러 발생 시간
        errorResponse.put("status", status.value());            // HTTP 상태 코드 (숫자)
        errorResponse.put("error", status.getReasonPhrase());   // HTTP 상태 메시지 (예: "Unauthorized")
        errorResponse.put("message", message);                  // 상세 에러 메시지
        errorResponse.put("errorCode", errorCode);              // 커스텀 에러 코드 (프론트엔드에서 에러 타입 구분용)
        
        return ResponseEntity.status(status).body(errorResponse);
    }
}