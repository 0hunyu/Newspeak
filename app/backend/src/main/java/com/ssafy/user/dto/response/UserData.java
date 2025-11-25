package com.ssafy.user.dto.response;

public class UserData {
    private UserProfileResponse user;

    public UserData() {}

    public UserData(UserProfileResponse user) {
        this.user = user;
    }

    public UserProfileResponse getUser() { return user; }
    public void setUser(UserProfileResponse user) { this.user = user; }
}