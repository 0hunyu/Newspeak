package com.ssafy.auth.dto;

/**
 * 로그인 응답 데이터를 감싸는 DTO 클래스
 */
public class LoginDataDTO {
    private UserInfoDTO user;
    private TokenInfoDTO token;
    
    public LoginDataDTO() {}
    
    public LoginDataDTO(UserInfoDTO user, TokenInfoDTO token) {
        this.user = user;
        this.token = token;
    }
    
    public UserInfoDTO getUser() { return user; }
    public void setUser(UserInfoDTO user) { this.user = user; }
    public TokenInfoDTO getToken() { return token; }
    public void setToken(TokenInfoDTO token) { this.token = token; }
}