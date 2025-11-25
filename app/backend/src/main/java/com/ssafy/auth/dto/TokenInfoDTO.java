package com.ssafy.auth.dto;

/**
 * 토큰 정보를 담는 DTO 클래스 (로그인 응답용)
 */
public class TokenInfoDTO {
    private String accessToken;
    private String refreshToken;
    
    public TokenInfoDTO() {}
    
    public TokenInfoDTO(String accessToken, String refreshToken) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
    }
    
    public static TokenInfoDTO from(LoginResponseDTO loginResponse) {
        return new TokenInfoDTO(
            loginResponse.getAccessToken(),
            loginResponse.getRefreshToken()
        );
    }
    
    public String getAccessToken() { return accessToken; }
    public String getRefreshToken() { return refreshToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }
    public void setRefreshToken(String refreshToken) { this.refreshToken = refreshToken; }
}