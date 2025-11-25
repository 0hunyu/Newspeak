package com.ssafy.user.controller;

import com.ssafy.user.entity.User;
import com.ssafy.user.service.UserService;
import com.ssafy.auth.service.AuthService;
import com.ssafy.common.jwt.JwtTokenProvider;
import com.ssafy.common.dto.response.ApiResponse;
import com.ssafy.user.dto.request.UpdateUserRequest;
import com.ssafy.user.dto.request.SearchUserRequest;
import com.ssafy.user.dto.response.UserProfileResponse;
import com.ssafy.user.dto.response.UserSearchResponse;
import com.ssafy.user.dto.response.UserData;
import com.ssafy.user.dto.response.UsersData;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.Valid;

import java.util.List;
import java.util.Map;

/**
 * 사용자 관리 관련 REST API를 제공하는 컨트롤러
 * 
 * 이 컨트롤러는 사용자 정보 조회, 수정, 탈퇴 등의 기능을 제공합니다.
 * 인증이 필요한 API들로 구성되어 있으며, JWT 토큰을 통해 현재 사용자를 식별합니다.
 * 
 * 제공되는 API 엔드포인트:
 * 1. GET /api/v1/users/me - 현재 사용자 정보 조회
 * 2. PATCH /api/v1/users/me - 사용자 정보 수정 (닉네임, 이메일, 프로필 이미지)
 * 3. DELETE /api/v1/users/me - 회원탈퇴
 * 4. GET /api/v1/users/search - 사용자 검색 (닉네임 기반)
 * 
 * 인증 방식:
 * - 모든 API는 HttpOnly 쿠키에 저장된 JWT 토큰이 필요합니다
 * - JwtAuthenticationFilter에서 쿠키에서 토큰을 추출하고 검증하여 사용자 이메일을 추출합니다
 * - @AuthenticationPrincipal 어노테이션으로 현재 사용자 이메일을 주입받습니다
 * 
 * 에러 처리:
 * - 모든 예외는 GlobalExceptionHandler에서 일관성 있게 처리됩니다
 * - 클라이언트에게는 JSON 형태의 에러 응답이 반환됩니다
 * 
 * 보안 고려사항:
 * - 사용자는 자신의 정보만 조회/수정할 수 있습니다
 * - 다른 사용자의 정보에 접근하려는 시도는 차단됩니다
 * - 민감한 정보(내부 정보, 카카오 정보 등)는 응답에서 제외됩니다
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {
    
    // 사용자 관리 비즈니스 로직을 처리하는 서비스
    private final UserService userService;
    
    // 인증 관련 비즈니스 로직을 처리하는 서비스
    private final AuthService authService;
    
    // JWT 토큰 추출을 위한 컴포넌트
    private final JwtTokenProvider jwtTokenProvider;
    
    /**
     * 현재 로그인한 사용자의 프로필 정보를 조회합니다.
     * 
     * JWT 토큰에서 추출한 사용자 이메일로 해당 사용자의 상세 정보를 반환합니다.
     * 민감한 정보는 제외하고 클라이언트에서 필요한 정보만 포함합니다.
     * 
     * @param email JWT 토큰에서 추출한 현재 사용자 이메일
     * @return 사용자 프로필 정보를 담은 응답 객체
     * 
     * 요청 예시:
     * GET /api/v1/users/me
     * Cookie: accessToken=eyJhbGciOiJIUzI1NiIs...
     * 
     * 응답 예시:
     * {
     *   "email": "kakao_12345678",
     *   "nickname": "홍길동",
     *   "email": "hong@example.com",
     *   "profileImageUrl": "https://example.com/profile.jpg",
     *   "createdAt": "2024-01-15T10:30:00",
     *   "updatedAt": "2024-01-20T14:20:00"
     * }
     */
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserData>> getCurrentUserProfile(@AuthenticationPrincipal String email) {
        log.info("사용자 프로필 조회 요청: email = {}", email);
        
        try {
            // UserService에서 사용자 정보 조회
            User user = userService.getUserByEmail(email);
            
            // 응답 데이터 구조 생성
            UserData userData = new UserData(UserProfileResponse.from(user));
            ApiResponse<UserData> response = ApiResponse.success("내 정보 조회 성공", userData);
            
            log.info("사용자 프로필 조회 성공: email = {}, nickname = {}", email, user.getNickname());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("사용자 프로필 조회 실패: email = {}, error = {}", email, e.getMessage(), e);
            throw e; // GlobalExceptionHandler에서 처리
        }
    }
    
    /**
     * 현재 사용자의 정보를 수정합니다.
     * 
     * @param email JWT 토큰에서 추출한 현재 사용자 이메일
     * @param request 새로운 정보를 담은 요청 객체 (닉네임, 이메일, 프로필 이미지 중 수정할 항목만 포함)
     * @return 수정된 사용자 정보
     * 
     * 요청 예시:
     * PATCH /api/v1/users/me
     * Cookie: accessToken=eyJhbGciOiJIUzI1NiIs...
     * {
     *   "nickname": "새로운닉네임",
     *   "email": "new@example.com",
     *   "profileImageUrl": "https://example.com/new-profile.jpg"
     * }
     * 
     * 응답 예시:
     * {
     *   "email": "kakao_12345678",
     *   "nickname": "새로운닉네임",
     *   "email": "hong@example.com",
     *   "profileImageUrl": "https://example.com/profile.jpg",
     *   "updatedAt": "2024-01-21T15:30:00"
     * }
     */
    @PatchMapping("/me")
    public ResponseEntity<ApiResponse<UserData>> updateUserProfile(
            @AuthenticationPrincipal String email,
            @Valid @RequestBody UpdateUserRequest request) {
        
        log.info("사용자 정보 수정 요청: email = {}", email);
        
        try {
            User updatedUser = null;
            
            // 요청에 따라 해당하는 필드만 업데이트
            if (request.getNickname() != null) {
                updatedUser = userService.updateNickname(email, request.getNickname());
            }
            if (request.getEmail() != null) {
                updatedUser = userService.updateEmail(email, request.getEmail());
            }
            if (request.getProfileImageUrl() != null) {
                updatedUser = userService.updateProfileImage(email, request.getProfileImageUrl());
            }
            
            // 변경사항이 없는 경우 기존 사용자 정보 조회
            if (updatedUser == null) {
                updatedUser = userService.getUserByEmail(email);
            }
            
            UserData userData = new UserData(UserProfileResponse.from(updatedUser));
            ApiResponse<UserData> response = ApiResponse.success("정보가 수정되었습니다.", userData);
            
            log.info("사용자 정보 수정 성공: email = {}", email);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("사용자 정보 수정 실패: email = {}, error = {}", email, e.getMessage(), e);
            throw e;
        }
    }
    
    /**
     * 현재 사용자의 계정을 탈퇴 처리합니다.
     * 
     * 실제 데이터를 삭제하지 않고 계정을 비활성화하는 소프트 삭제 방식을 사용합니다.
     * 탈퇴 후에는 해당 JWT 토큰도 무효화되어야 하므로, 
     * 클라이언트에서는 저장된 토큰을 삭제해야 합니다.
     * 
     * @param email JWT 토큰에서 추출한 현재 사용자 이메일
     * @return 탈퇴 처리 결과 메시지
     * 
     * 요청 예시:
     * DELETE /api/v1/users/me
     * Cookie: accessToken=eyJhbGciOiJIUzI1NiIs...
     * 
     * 응답 예시:
     * {
     *   "message": "회원탈퇴가 완료되었습니다.",
     *   "success": true
     * }
     */
    @DeleteMapping("/me")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@AuthenticationPrincipal String email) {
        log.info("회원탈퇴 요청: email = {}", email);
        
        try {
            // UserService에서 계정 비활성화 처리
            boolean success = userService.deactivateUser(email);
            
            if (success) {
                log.info("회원탈퇴 처리 성공: email = {}", email);
                
                ApiResponse<Void> response = ApiResponse.success("회원탈퇴가 완료되었습니다.");
                return ResponseEntity.ok(response);
                
            } else {
                log.warn("회원탈퇴 처리 실패: email = {}", email);
                throw new RuntimeException("회원탈퇴 처리에 실패했습니다.");
            }
            
        } catch (Exception e) {
            log.error("회원탈퇴 처리 중 오류: email = {}, error = {}", email, e.getMessage(), e);
            throw e;
        }
    }
    
    /**
     * 닉네임으로 사용자를 검색합니다.
     * 
     * 부분 일치 검색을 지원하며, 활성화된 사용자만 검색됩니다.
     * 친구 찾기나 사용자 검색 기능에서 사용됩니다.
     * 
     * @param nickname 검색할 닉네임 (쿼리 파라미터)
     * @return 검색된 사용자 목록
     * 
     * 요청 예시:
     * GET /api/v1/users/search?nickname=홍길
     * Cookie: accessToken=eyJhbGciOiJIUzI1NiIs...
     * 
     * 응답 예시:
     * [
     *   {
     *     "email": "kakao_12345678",
     *     "nickname": "홍길동",
     *     "profileImageUrl": "https://example.com/profile1.jpg"
     *   },
     *   {
     *     "email": "kakao_87654321", 
     *     "nickname": "홍길순",
     *     "profileImageUrl": "https://example.com/profile2.jpg"
     *   }
     * ]
     */
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<UsersData>> searchUsers(@RequestParam String nickname) {
        log.info("사용자 검색 요청: nickname = {}", nickname);
        
        try {
            // UserService에서 닉네임으로 사용자 검색
            List<User> users = userService.searchUsersByNickname(nickname);
            
            // 응답 DTO로 변환 (검색 결과용 간소화된 정보)
            List<UserSearchResponse> userList = users.stream()
                    .map(UserSearchResponse::from)
                    .toList();
            
            UsersData usersData = new UsersData(userList);
            ApiResponse<UsersData> response = ApiResponse.success("성공하였습니다.", usersData);
            
            log.info("사용자 검색 완료: nickname = {}, 결과 수 = {}", nickname, userList.size());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("사용자 검색 실패: nickname = {}, error = {}", nickname, e.getMessage(), e);
            throw e;
        }
    }
    
    
}