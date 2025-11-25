package com.ssafy.user.dto.response;

import java.util.List;

public class UsersData {
    private List<UserSearchResponse> users;

    public UsersData() {}

    public UsersData(List<UserSearchResponse> users) {
        this.users = users;
    }

    public List<UserSearchResponse> getUsers() { return users; }
    public void setUsers(List<UserSearchResponse> users) { this.users = users; }
}