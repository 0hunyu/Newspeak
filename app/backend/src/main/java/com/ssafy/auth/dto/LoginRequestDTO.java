package com.ssafy.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import jakarta.validation.constraints.NotBlank;

/**
 * 카카오 로그인 요청을 위한 DTO 클래스
 * 
 * 프론트엔드에서 카카오 로그인을 완료한 후 받은 Access Token을 백엔드로 전송하는 데이터를 담습니다.
 * 
 * 사용 시나리오:
 * 1. 프론트엔드에서 카카오 JavaScript SDK를 통해 로그인 진행
 * 2. 카카오 로그인 성공 후 Access Token을 받음
 * 3. 해당 Access Token을 이 DTO에 담아서 백엔드로 전송
 * 4. 백엔드에서 Access Token을 이용해 카카오 API에서 사용자 정보 조회
 * 5. 사용자 정보로 회원가입/로그인 처리 및 JWT 토큰 발급
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class LoginRequestDTO {
    
    /**
     * 카카오 로그인 후 프론트엔드에서 받은 Access Token
     * 
     * 프론트엔드에서 카카오 JavaScript SDK를 통해 로그인 완료 후 받은 토큰입니다.
     * 이 토큰을 사용하여 카카오 API에서 사용자 정보를 조회할 수 있습니다.
     * 
     * 예시: "AAAAAgNo9Yom7X..."
     */
    @NotBlank(message = "카카오 액세스 토큰은 필수입니다")
    private String accessToken;
    
    public void setAccessToken(String accessToken) {
        this.accessToken = accessToken;
    }
}