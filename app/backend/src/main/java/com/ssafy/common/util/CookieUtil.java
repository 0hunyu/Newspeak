package com.ssafy.common.util;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;

/**
 * JWT 토큰을 HttpOnly 쿠키로만 관리하기 위한 유틸리티 클래스
 */
@Component
public class CookieUtil {
    
    public static final String ACCESS_TOKEN_COOKIE = "accessToken";
    public static final String REFRESH_TOKEN_COOKIE = "refreshToken";
    
    private static final int ACCESS_TOKEN_EXPIRE_TIME = 60 * 60; // 1시간
    private static final int REFRESH_TOKEN_EXPIRE_TIME = 7 * 24 * 60 * 60; // 7일
    
    /**
     * Access Token을 HttpOnly 쿠키로 설정
     */
//    public void setAccessTokenCookie(HttpServletResponse response, String accessToken) {
//        Cookie cookie = new Cookie(ACCESS_TOKEN_COOKIE, accessToken);
//        cookie.setHttpOnly(true);
//        cookie.setSecure(false); // 개발환경
//        cookie.setPath("/api/v1");
//        cookie.setMaxAge(ACCESS_TOKEN_EXPIRE_TIME);
//        response.addCookie(cookie);
//    }

    
    /**
     * Refresh Token을 HttpOnly 쿠키로 설정
     */
//    public void setRefreshTokenCookie(HttpServletResponse response, String refreshToken) {
//        Cookie cookie = new Cookie(REFRESH_TOKEN_COOKIE, refreshToken);
//        cookie.setHttpOnly(true);
//        cookie.setSecure(true);
//        cookie.setPath("/api/v1/auth/refresh");
//        cookie.setMaxAge(REFRESH_TOKEN_EXPIRE_TIME);
//        response.addCookie(cookie);
//    }
    
    /**
     * Access Token 쿠키 삭제
     */
//    public void clearAccessTokenCookie(HttpServletResponse response) {
//        Cookie cookie = new Cookie(ACCESS_TOKEN_COOKIE, null);
//        cookie.setHttpOnly(true);
//        cookie.setSecure(false);
//        cookie.setPath("/api/v1");
//        cookie.setMaxAge(0);
//        response.addCookie(cookie);
//    }
    
    /**
     * Refresh Token 쿠키 삭제
     */
//    public void clearRefreshTokenCookie(HttpServletResponse response) {
//        Cookie cookie = new Cookie(REFRESH_TOKEN_COOKIE, null);
//        cookie.setHttpOnly(true);
//        cookie.setSecure(false);
//        cookie.setPath("/api/v1/auth/refresh");
//        cookie.setMaxAge(0);
//        response.addCookie(cookie);
//    }
    
    /**
     * 요청에서 특정 쿠키 값을 추출
     */
    public String getCookieValue(HttpServletRequest request, String cookieName) {
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if (cookieName.equals(cookie.getName())) {
                    return cookie.getValue();
                }
            }
        }
        return null;
    }
    
    /**
     * Access Token 쿠키 값 추출
     */
    public String getAccessToken(HttpServletRequest request) {
        return getCookieValue(request, ACCESS_TOKEN_COOKIE);
    }
    
    /**
     * Refresh Token 쿠키 값 추출
     */
    public String getRefreshToken(HttpServletRequest request) {
        return getCookieValue(request, REFRESH_TOKEN_COOKIE);
    }



    // Access Token 설정
    public void setAccessTokenCookie(HttpServletResponse response, String accessToken) {
        String cookieString = String.format(
                "%s=%s; Path=/; Max-Age=%d; HttpOnly; Secure; SameSite=None",
                ACCESS_TOKEN_COOKIE, accessToken, ACCESS_TOKEN_EXPIRE_TIME
        );
        response.addHeader(HttpHeaders.SET_COOKIE, cookieString);
    }

    // Refresh Token 설정
    public void setRefreshTokenCookie(HttpServletResponse response, String refreshToken) {
        String cookieString = String.format(
                "%s=%s; Path=/api/v1/auth/refresh; Max-Age=%d; HttpOnly; Secure; SameSite=None",
                REFRESH_TOKEN_COOKIE, refreshToken, REFRESH_TOKEN_EXPIRE_TIME
        );
        response.addHeader(HttpHeaders.SET_COOKIE, cookieString);
    }

    /**
     * Access Token 쿠키 삭제
     */
    public void clearAccessTokenCookie(HttpServletResponse response) {
        String cookieString = String.format(
                "%s=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None",
                ACCESS_TOKEN_COOKIE
        );
        response.addHeader(HttpHeaders.SET_COOKIE, cookieString);
    }

    /**
     * Refresh Token 쿠키 삭제
     */
    public void clearRefreshTokenCookie(HttpServletResponse response) {
        String cookieString = String.format(
                "%s=; Path=/api/v1/auth/refresh; Max-Age=0; HttpOnly; Secure; SameSite=None",
                REFRESH_TOKEN_COOKIE
        );
        response.addHeader(HttpHeaders.SET_COOKIE, cookieString);
    }

}