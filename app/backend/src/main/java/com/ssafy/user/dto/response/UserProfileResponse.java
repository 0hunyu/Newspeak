package com.ssafy.user.dto.response;

import com.ssafy.user.entity.User;

public class UserProfileResponse {
    private Long id;
    private String email;
    private String nickname;
    private String profileImageUrl;
    private Integer rating;
    private String createdAt;
    private String updatedAt;

    public UserProfileResponse() {}

    public UserProfileResponse(Long id, String email, String nickname,
                             String profileImageUrl, Integer rating, String createdAt, String updatedAt) {
        this.id = id;
        this.email = email;
        this.nickname = nickname;
        this.profileImageUrl = profileImageUrl;
        this.rating = rating;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public static UserProfileResponse from(User user) {
        return new UserProfileResponse(
            user.getId(),
            user.getEmail(),
            user.getNickname(),
            user.getProfileImageUrl(),
            user.getRating(),
            user.getCreatedAt().toString(),
            user.getUpdatedAt().toString()
        );
    }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getNickname() { return nickname; }
    public String getProfileImageUrl() { return profileImageUrl; }
    public Integer getRating() { return rating; }
    public String getCreatedAt() { return createdAt; }
    public String getUpdatedAt() { return updatedAt; }
}