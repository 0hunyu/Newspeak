package com.ssafy.common.config;

import com.ssafy.auth.repository.RefreshTokenRepository;
import com.ssafy.common.jwt.JwtAuthenticationEntryPoint;
import com.ssafy.common.jwt.JwtAuthenticationFilter;
import com.ssafy.common.jwt.JwtTokenProvider;
import com.ssafy.common.util.CookieUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * Spring Security 전체 보안 설정을 담당하는 구성 클래스
 * 
 * 이 클래스는 JWT 기반 인증 시스템의 전반적인 보안 설정을 관리합니다:
 * 
 * 주요 설정 내용:
 * 1. JWT 기반 인증 (세션 사용 안 함 - STATELESS)
 * 2. CSRF 보호 비활성화 (JWT 사용 시 불필요)
 * 3. CORS 설정 (프론트엔드와의 통신을 위해)
 * 4. 인증이 필요한 경로와 공개 경로 구분
 * 5. JwtAuthenticationFilter를 Spring Security 필터 체인에 등록
 * 6. 비밀번호 암호화를 위한 PasswordEncoder 설정
 * 
 * 보안 필터 실행 순서:
 * JwtAuthenticationFilter → UsernamePasswordAuthenticationFilter → ... → 기타 필터들
 */
@Configuration
@EnableWebSecurity  // Spring Security 활성화
@RequiredArgsConstructor
public class SecurityConfig {
    
    // JWT 토큰 관련 작업을 처리하는 컴포넌트
    private final JwtTokenProvider jwtTokenProvider;
    // Redis를 통한 토큰 블랙리스트 확인을 위한 리포지토리
    private final RefreshTokenRepository refreshTokenRepository;
    // 쿠키에서 토큰을 추출하기 위한 유틸리티
    private final CookieUtil cookieUtil;
    // 인증 실패 시 JSON 응답을 반환하는 EntryPoint
    private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;

    private static final String[] SWAGGER_WHITELIST = {
            "/swagger", "/swagger-ui/**", "/v3/api-docs/**", "/v3/api-docs.yaml",
            "/api-docs", "/api-docs/**", "/v3/api-docs/**",
    };
    
    /**
     * 비밀번호 암호화를 위한 PasswordEncoder 빈을 등록합니다.
     * 
     * BCryptPasswordEncoder는 단방향 해시 함수로 비밀번호를 암호화합니다.
     * 동일한 비밀번호라도 매번 다른 해시값을 생성하여 보안성을 높입니다.
     * 
     * @return BCryptPasswordEncoder 인스턴스
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
    
    /**
     * Spring Security의 핵심인 SecurityFilterChain을 구성합니다.
     * 
     * 이 메서드에서 전체적인 보안 정책을 설정합니다:
     * - CSRF 비활성화 (JWT는 상태를 저장하지 않으므로 CSRF 공격에 안전)
     * - CORS 설정 적용
     * - 세션 정책을 STATELESS로 설정 (JWT 사용 시 세션 불필요)
     * - URL별 접근 권한 설정
     * - JWT 인증 필터를 필터 체인에 추가
     * 
     * @param http HttpSecurity 설정 객체
     * @return 설정이 완료된 SecurityFilterChain
     * @throws Exception 설정 중 오류 발생 시
     */
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        // JWT 인증 필터 생성 (JwtTokenProvider, RefreshTokenRepository, CookieUtil 주입)
        JwtAuthenticationFilter jwtAuthenticationFilter = new JwtAuthenticationFilter(jwtTokenProvider, refreshTokenRepository, cookieUtil);
        
        http
            // CSRF(Cross-Site Request Forgery) 보호 비활성화
            // JWT는 stateless하므로 CSRF 공격에 안전함
            .csrf(AbstractHttpConfigurer::disable)

            // CORS(Cross-Origin Resource Sharing) 설정 적용
            // 프론트엔드 애플리케이션과의 통신을 위해 필요
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))

            // 세션 관리 정책을 STATELESS로 설정
            // JWT 토큰 기반 인증에서는 서버에 세션을 저장하지 않음
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

            // URL별 접근 권한 설정
            .authorizeHttpRequests(auth -> auth
                    .requestMatchers("/api/v1/auth/**").permitAll()    // 인증 관련 API는 모두 허용 (로그인, 회원가입 등)
                    .requestMatchers("/api/v1/public/**").permitAll()  // 공개 API는 모두 허용
                    .requestMatchers("/api/v1/data/**").permitAll()
                    .requestMatchers("/api/v1/shadowing/news").permitAll()
                    .requestMatchers(SWAGGER_WHITELIST).permitAll()
                    .anyRequest().authenticated()                   // 그 외 모든 요청은 인증 필요
            )

            // 인증 실패 시 커스텀 EntryPoint 사용 (JSON 응답 반환)
            .exceptionHandling(exception -> exception
                    .authenticationEntryPoint(jwtAuthenticationEntryPoint)
            )

            // JWT 인증 필터를 UsernamePasswordAuthenticationFilter 이전에 추가
            // 이렇게 하면 일반적인 폼 로그인 처리 전에 JWT 토큰을 먼저 확인
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
        
        return http.build(); // 설정된 SecurityFilterChain 반환
    }
    
    /**
     * CORS(Cross-Origin Resource Sharing) 설정을 구성합니다.
     * 
     * CORS는 웹 브라우저에서 다른 도메인의 서버로 요청을 보낼 때 적용되는 보안 정책입니다.
     * 프론트엔드 애플리케이션(예: React, Vue.js 등)이 다른 포트나 도메인에서 실행될 때
     * 백엔드 API 서버와 통신하기 위해 필요한 설정입니다.
     * 
     * @return CORS 설정이 적용된 CorsConfigurationSource
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        
        // TODO : 프론트엔드 로컬환경 개발용 임시 설정
        configuration.setAllowedOrigins(List.of(
                "http://localhost:3000",
                "https://dev.gggkkk.site",
                "https://j13c204a.p.ssafy.io",
                "https://j13c204.p.ssafy.io"
        ));
        
        // 허용할 HTTP 메서드 지정
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        
        // 모든 헤더 허용 (Authorization, Content-Type 등)
        configuration.setAllowedHeaders(List.of("*"));
        
        // 쿠키나 인증 정보를 포함한 요청 허용
        // JWT를 Cookie에 저장하거나 인증이 필요한 요청에서 사용
        configuration.setAllowCredentials(true);
        
        // 모든 경로("/**")에 대해 위 CORS 설정을 적용
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}