package com.ssafy.common.jwt;

import com.ssafy.common.dto.response.ApiResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/**
 * 인증되지 않은 사용자가 보호된 리소스에 접근할 때 호출되는 EntryPoint
 * 
 * Spring Security에서 인증이 필요한 리소스에 인증되지 않은 사용자가 접근할 때
 * 기본적으로 로그인 페이지로 리디렉션하거나 기본 401 에러 페이지를 보여주는데,
 * JWT 기반 API에서는 JSON 형태의 에러 응답을 반환해야 하므로 커스텀 EntryPoint를 구현합니다.
 */
@Component
public class JwtAuthenticationEntryPoint implements AuthenticationEntryPoint {
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    /**
     * 인증 실패 시 호출되는 메서드
     * 
     * @param request HTTP 요청 객체
     * @param response HTTP 응답 객체  
     * @param authException 인증 예외
     * @throws IOException I/O 처리 중 오류 발생 시
     */
    @Override
    public void commence(HttpServletRequest request, 
                        HttpServletResponse response,
                        AuthenticationException authException) throws IOException {
        
        // JSON 응답 설정
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        // ApiResponse 형태로 에러 응답 생성
        Map<String, String> errorData = new HashMap<>();
        errorData.put("errorCode", "TOKEN_REQUIRED");
        
        ApiResponse<Map<String, String>> apiResponse = ApiResponse.error("인증 토큰 누락", errorData);
        
        // JSON 형태로 응답
        response.getWriter().write(objectMapper.writeValueAsString(apiResponse));
    }
}