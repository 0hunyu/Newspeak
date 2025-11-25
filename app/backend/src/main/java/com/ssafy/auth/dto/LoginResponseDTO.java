package com.ssafy.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 로그인 성공 후 클라이언트에게 반환하는 응답 DTO 클래스
 * 
 * 카카오 로그인이 성공하면 JWT Access Token과 Refresh Token을
 * 클라이언트에게 전달하기 위한 데이터 전송 객체입니다.
 * 
 * 응답 형식:
 * {
 *   "accessToken": "eyJhbGciOiJIUzI1NiIs...",
 *   "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
 *   "tokenType": "Bearer",
 *   "expiresIn": 3600,
 *   "userId": "kakao_12345678",
 *   "nickname": "홍길동"
 * }
 * 
 * 사용 시나리오:
 * 1. 카카오 로그인 성공 후 JWT 토큰 발급
 * 2. 이 DTO에 토큰 정보와 사용자 기본 정보를 담아서 반환
 * 3. 클라이언트에서 accessToken을 헤더에 포함하여 API 호출
 * 4. accessToken 만료 시 refreshToken으로 새로운 토큰 발급
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginResponseDTO {
    
    /**
     * JWT Access Token
     * 
     * API 요청 시 Authorization 헤더에 포함하여 사용하는 토큰입니다.
     * 상대적으로 짧은 유효시간(기본 1시간)을 가집니다.
     * 
     * 사용법: Authorization: Bearer {accessToken}
     */
    private String accessToken;
    
    /**
     * JWT Refresh Token
     * 
     * Access Token이 만료되었을 때 새로운 토큰을 발급받기 위해 사용하는 토큰입니다.
     * 상대적으로 긴 유효시간(기본 24시간)을 가지며, Redis에 저장됩니다.
     * 
     * 보안상 안전한 곳에 저장하고, 토큰 재발급 시에만 사용해야 합니다.
     */
    private String refreshToken;
    
    /**
     * 토큰 타입
     * 
     * JWT 토큰의 타입을 나타냅니다. 일반적으로 "Bearer"를 사용합니다.
     * HTTP Authorization 헤더에서 "Bearer {token}" 형식으로 사용됩니다.
     */
    private String tokenType;
    
    /**
     * Access Token 만료 시간 (초 단위)
     * 
     * Access Token이 몇 초 후에 만료되는지를 나타냅니다.
     * 클라이언트에서 토큰 만료 전에 미리 갱신할 수 있도록 정보를 제공합니다.
     * 
     * 예시: 3600 (1시간 = 3600초)
     */
    private Long expiresIn;
    
    /**
     * 사용자 이메일 주소
     * 
     * 카카오에서 제공받은 사용자의 이메일 주소입니다.
     * JWT 토큰의 subject 클레임에 저장되는 값과 동일합니다.
     * 
     * 예시: "user@example.com"
     */
    private String email;
    
    /**
     * 사용자 닉네임
     * 
     * 카카오에서 가져온 사용자의 닉네임입니다.
     * 클라이언트에서 사용자 인터페이스에 표시할 수 있습니다.
     * 
     * 예시: "홍길동"
     */
    private String nickname;
    
    /**
     * 사용자 프로필 이미지 URL
     * 
     * 카카오에서 가져온 사용자의 프로필 이미지 URL입니다.
     * 클라이언트에서 사용자 프로필 이미지를 표시할 때 사용할 수 있습니다.
     * 
     * 예시: "https://k.kakaocdn.net/dn/abcd/image.jpg"
     */
    private String profileImageUrl;
    
    /**
     * 로그인 응답 DTO를 생성하는 정적 팩토리 메서드
     * 
     * @param accessToken JWT Access Token
     * @param refreshToken JWT Refresh Token
     * @param expiresIn Access Token 만료 시간 (초)
     * @param email 사용자 이메일
     * @param nickname 사용자 닉네임
     * @param profileImageUrl 사용자 프로필 이미지 URL
     * @return 생성된 LoginResponseDTO 인스턴스
     */
    public static LoginResponseDTO of(String accessToken, String refreshToken, 
                                    Long expiresIn, String email, String nickname, String profileImageUrl) {
        return LoginResponseDTO.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(expiresIn)
                .email(email)
                .nickname(nickname)
                .profileImageUrl(profileImageUrl)
                .build();
    }
}