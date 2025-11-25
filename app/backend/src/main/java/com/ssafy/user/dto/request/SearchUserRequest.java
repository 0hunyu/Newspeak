package com.ssafy.user.dto.request;

import jakarta.validation.constraints.Size;

public class SearchUserRequest {
    @Size(min = 1, max = 50, message = "닉네임은 1자 이상 50자 이하여야 합니다")
    private String nickname;

    public SearchUserRequest() {}

    public SearchUserRequest(String nickname) {
        this.nickname = nickname;
    }

    public String getNickname() { return nickname; }
    public void setNickname(String nickname) { this.nickname = nickname; }
}