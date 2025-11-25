package com.ssafy.auth.dto;

/**
 * 사용자 정보를 담는 DTO 클래스 (로그인 응답용)
 */
public class UserInfoDTO {
    private Long id;
    private String email;
    private String nickname;
    private String profileImageUrl;
    private Integer rating;
    private String createdAt;
    private String updatedAt;
    
    public UserInfoDTO() {}
    
    public UserInfoDTO(Long id, String email, String nickname, String profileImageUrl, 
                   Integer rating, String createdAt, String updatedAt) {
        this.id = id;
        this.email = email;
        this.nickname = nickname;
        this.profileImageUrl = profileImageUrl;
        this.rating = rating;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }
    
    public static UserInfoDTO from(LoginResponseDTO loginResponse) {
        return new UserInfoDTO(
            null, // ID는 별도로 조회해야 함
            loginResponse.getEmail(),
            loginResponse.getNickname(),
            loginResponse.getProfileImageUrl(),
            0, // 기본 rating
            null, // createdAt
            null  // updatedAt
        );
    }
    
    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getNickname() { return nickname; }
    public String getProfileImageUrl() { return profileImageUrl; }
    public Integer getRating() { return rating; }
    public String getCreatedAt() { return createdAt; }
    public String getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setEmail(String email) { this.email = email; }
    public void setNickname(String nickname) { this.nickname = nickname; }
    public void setProfileImageUrl(String profileImageUrl) { this.profileImageUrl = profileImageUrl; }
    public void setRating(Integer rating) { this.rating = rating; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}