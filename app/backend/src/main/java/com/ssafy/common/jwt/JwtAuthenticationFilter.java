package com.ssafy.common.jwt;

import com.ssafy.auth.repository.RefreshTokenRepository;
import com.ssafy.common.exception.JwtException;
import com.ssafy.common.util.CookieUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * JWT 토큰 기반 인증을 처리하는 Spring Security 필터
 * 
 * 이 필터는 모든 HTTP 요청을 가로채서 JWT 토큰을 검증하고 인증을 처리합니다.
 * Spring Security 필터 체인에서 UsernamePasswordAuthenticationFilter 이전에 실행됩니다.
 * 
 * 동작 과정:
 * 1. HTTP 요청의 쿠키에서 accessToken을 추출
 * 2. 토큰이 유효한지 검증 (JwtTokenProvider.validateToken 사용)
 * 3. 유효하면 토큰에서 사용자 정보를 추출하여 Authentication 객체 생성
 * 4. SecurityContextHolder에 Authentication 설정 (Spring Security가 인증된 사용자로 인식)
 * 5. 토큰이 유효하지 않으면 401 Unauthorized 응답 반환
 * 
 * OncePerRequestFilter를 상속받아 요청당 한 번만 실행되도록 보장합니다.
 */
@Slf4j
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    
    // JWT 토큰 생성/검증/파싱을 담당하는 컴포넌트
    private final JwtTokenProvider jwtTokenProvider;
    // Redis를 통한 토큰 블랙리스트 확인을 위한 리포지토리
    private final RefreshTokenRepository refreshTokenRepository;
    // 쿠키에서 토큰을 추출하기 위한 유틸리티
    private final CookieUtil cookieUtil;
    
    // 생성자
    public JwtAuthenticationFilter(JwtTokenProvider jwtTokenProvider, RefreshTokenRepository refreshTokenRepository, CookieUtil cookieUtil) {
        this.jwtTokenProvider = jwtTokenProvider;
        this.refreshTokenRepository = refreshTokenRepository;
        this.cookieUtil = cookieUtil;
    }
    
    /**
     * 모든 HTTP 요청에서 JWT 토큰 인증을 처리하는 핵심 메서드
     * 
     * 이 메서드는 Spring Security 필터 체인에서 자동으로 호출되며,
     * 각 HTTP 요청마다 한 번씩 실행됩니다.
     * 
     * @param request HTTP 요청 객체 (Authorization 헤더에서 토큰 추출)
     * @param response HTTP 응답 객체 (에러 시 401 응답 작성)
     * @param filterChain 다음 필터로 요청을 전달하기 위한 필터 체인
     * @throws ServletException 서블릿 처리 중 오류 발생 시
     * @throws IOException I/O 처리 중 오류 발생 시
     */
    @Override
    protected void doFilterInternal(HttpServletRequest request, 
                                  HttpServletResponse response, 
                                  FilterChain filterChain) throws ServletException, IOException {

        log.info("request URI: {}", request.getRequestURI());
        log.info("request method: {}", request.getMethod());
        log.info("request host: {}", request.getRemoteUser());
        // 1. HTTP 요청의 쿠키에서 accessToken 추출
        String token = cookieUtil.getAccessToken(request);
        
        try {
            // 2. 토큰이 존재하고 유효한지 검증
            if (token != null && jwtTokenProvider.validateToken(token)) {
                // 3. 토큰이 블랙리스트에 있는지 확인 (로그아웃된 토큰인지 검증)
                if (refreshTokenRepository.isBlacklisted(token)) {
                    throw new JwtException("Token has been blacklisted (logged out)");
                }
                
                // 4. 유효한 토큰에서 Authentication 객체 생성
                Authentication authentication = jwtTokenProvider.getAuthentication(token);
                
                // 5. SecurityContextHolder에 인증 정보 저장
                // 이후 @AuthenticationPrincipal, SecurityContextHolder.getContext().getAuthentication() 등으로 접근 가능
                SecurityContextHolder.getContext().setAuthentication(authentication);
            }
            // 토큰이 없거나 유효하지 않으면 인증 없이 진행 (SecurityConfig에서 permitAll 경로는 통과)
            
        } catch (JwtException e) {
            // 5. JWT 관련 예외 발생 시 인증 정보 클리어 및 401 에러 응답
            SecurityContextHolder.clearContext();                    // 기존 인증 정보 제거
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);  // HTTP 401 상태 코드 설정
            response.setContentType("application/json");             // JSON 응답 타입 설정
            response.setCharacterEncoding("UTF-8");                  // UTF-8 인코딩 설정
            response.getWriter().write("{\"error\": \"" + e.getMessage() + "\"}"); // 에러 메시지 JSON 형태로 응답
            return; // 필터 체인 중단, 다음 필터로 진행하지 않음
        }
        
        // 6. 다음 필터로 요청 전달 (인증이 성공했거나 토큰이 없는 경우)
        filterChain.doFilter(request, response);
    }
}
