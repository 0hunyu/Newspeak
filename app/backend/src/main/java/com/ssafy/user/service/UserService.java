package com.ssafy.user.service;

import com.ssafy.user.entity.User;
import com.ssafy.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * 사용자 관리 관련 비즈니스 로직을 처리하는 서비스 클래스
 * 
 * 이 서비스는 사용자 정보의 CRUD 작업과 관련된 비즈니스 규칙을 관리합니다.
 * UserRepository를 통해 데이터베이스와 상호작용하며, 
 * 복잡한 비즈니스 로직과 데이터 검증을 담당합니다.
 * 
 * 주요 기능들:
 * 1. 사용자 정보 조회 (단일/다중)
 * 2. 사용자 정보 수정 (닉네임, 프로필 이미지, 이메일)
 * 3. 사용자 계정 관리 (활성화/비활성화)
 * 4. 사용자 검색 및 통계
 * 5. 카카오 연동 사용자 관리
 * 
 * 트랜잭션 관리:
 * - 조회 작업: @Transactional(readOnly = true)로 성능 최적화
 * - 수정 작업: @Transactional로 데이터 일관성 보장
 * - 예외 발생 시 자동 롤백 처리
 * 
 * 예외 처리:
 * - 사용자를 찾을 수 없는 경우: UserNotFoundException
 * - 중복 데이터 등록 시: DuplicateException
 * - 잘못된 데이터 입력: IllegalArgumentException
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)  // 기본적으로 읽기 전용 트랜잭션
public class UserService {
    
    // User 엔티티의 데이터 접근을 담당하는 Repository
    private final UserRepository userRepository;
    
    /**
     * 이메일로 사용자 정보를 조회합니다.
     * 
     * JWT 토큰에서 추출한 이메일로 현재 로그인한 사용자의 정보를 조회할 때 사용됩니다.
     * 활성화된 사용자만 조회되며, 비활성화된(탈퇴한) 사용자는 조회되지 않습니다.
     * 
     * @param email 조회할 사용자의 이메일
     * @return 조회된 사용자 정보
     * @throws RuntimeException 사용자를 찾을 수 없거나 비활성화된 경우
     * 
     * 사용 예시:
     * User currentUser = userService.getUserByEmail("user@example.com");
     * return new UserProfileResponse(currentUser);
     */
    public User getUserByEmail(String email) {
        log.debug("사용자 조회 요청: email = {}", email);
        
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> {
                    log.warn("존재하지 않는 이메일로 조회 시도: {}", email);
                    return new RuntimeException("사용자를 찾을 수 없습니다: " + email);
                });
        
        // 비활성화된 사용자인 경우 예외 처리
        if (!user.isActive()) {
            log.warn("비활성화된 사용자 접근 시도: email = {}", email);
            throw new RuntimeException("비활성화된 사용자입니다: " + email);
        }
        
        log.debug("사용자 조회 성공: email = {}, nickname = {}", email, user.getNickname());
        return user;
    }
    
    
    /**
     * 모든 활성화된 사용자 목록을 조회합니다.
     * 
     * 관리자 페이지나 사용자 관리 기능에서 사용됩니다.
     * 대량의 데이터가 있을 수 있으므로 페이징 처리를 고려해야 합니다.
     * 
     * @return 활성화된 모든 사용자 목록
     * 
     * 주의사항:
     * - 대량의 데이터 조회 시 메모리 사용량 주의
     * - 향후 페이징 처리로 개선 필요
     */
    public List<User> getAllActiveUsers() {
        log.debug("활성화된 모든 사용자 조회 요청");
        List<User> users = userRepository.findByIsActiveTrue();
        log.info("활성화된 사용자 조회 완료: {} 명", users.size());
        return users;
    }
    
    /**
     * 닉네임으로 사용자를 검색합니다.
     * 
     * 부분 일치 검색을 지원하며, 대소문자를 구분하지 않습니다.
     * 사용자 검색 기능이나 친구 찾기 기능에서 사용됩니다.
     * 
     * @param nickname 검색할 닉네임 (부분 문자열 가능)
     * @return 닉네임이 일치하는 활성화된 사용자 목록
     * 
     * 사용 예시:
     * List<User> searchResults = userService.searchUsersByNickname("홍길");
     * // "홍길동", "홍길순" 등이 검색됨
     */
    public List<User> searchUsersByNickname(String nickname) {
        if (nickname == null || nickname.trim().isEmpty()) {
            log.warn("빈 닉네임으로 검색 시도");
            throw new IllegalArgumentException("검색할 닉네임을 입력해주세요.");
        }
        
        log.debug("닉네임으로 사용자 검색: nickname = {}", nickname);
        List<User> results = userRepository.findByNicknameContainingIgnoreCaseAndIsActiveTrue(nickname.trim());
        log.info("닉네임 검색 완료: 검색어 = {}, 결과 수 = {}", nickname, results.size());
        
        return results;
    }
    
    /**
     * 새로운 사용자를 생성합니다.
     * 
     * 카카오 로그인 시 신규 사용자 가입 처리에 사용됩니다.
     * 중복 검사와 데이터 검증을 수행합니다.
     * 
     * @param email 사용자 이메일 (필수)
     * @param nickname 사용자 닉네임
     * @param profileImageUrl 프로필 이미지 URL (선택사항)
     * @return 생성된 사용자 정보
     * @throws RuntimeException 중복된 이메일인 경우
     */
    @Transactional  // 쓰기 작업이므로 읽기 전용이 아닌 일반 트랜잭션
    public User createUser(String email, String nickname, String profileImageUrl) {
        log.info("신규 사용자 생성 요청: email = {}, nickname = {}", email, nickname);
        
        // 입력값 검증
        validateUserCreationInput(email, nickname);
        
        // 중복 사용자 검사
        if (userRepository.findByEmail(email).isPresent()) {
            log.error("중복된 이메일로 가입 시도: email = {}", email);
            throw new RuntimeException("이미 존재하는 이메일입니다: " + email);
        }
        
        // 새로운 사용자 엔티티 생성
        User newUser = User.builder()
                .email(email)
                .nickname(nickname.trim())
                .profileImageUrl(profileImageUrl)
                .isActive(true)
                .build();
        
        // 데이터베이스에 저장
        User savedUser = userRepository.save(newUser);
        
        log.info("신규 사용자 생성 완료: email = {}, id = {}", savedUser.getEmail(), savedUser.getId());
        return savedUser;
    }
    
    /**
     * 사용자의 닉네임을 수정합니다.
     * 
     * 사용자 프로필 편집 기능에서 사용됩니다.
     * 닉네임 유효성 검사를 수행합니다.
     * 
     * @param email 수정할 사용자의 이메일
     * @param newNickname 새로운 닉네임
     * @return 수정된 사용자 정보
     * @throws RuntimeException 사용자를 찾을 수 없거나 유효하지 않은 닉네임인 경우
     * 
     * 사용 예시:
     * User updatedUser = userService.updateNickname("user@example.com", "새닉네임");
     */
    @Transactional
    public User updateNickname(String email, String newNickname) {
        log.info("닉네임 수정 요청: email = {}, newNickname = {}", email, newNickname);
        
        // 사용자 조회 (존재하지 않으면 예외 발생)
        User user = getUserByEmail(email);
        
        // 닉네임 유효성 검사 및 업데이트 (User 엔티티의 비즈니스 메서드 사용)
        user.updateNickname(newNickname);
        
        // 변경사항 저장
        User updatedUser = userRepository.save(user);
        
        log.info("닉네임 수정 완료: email = {}, 이전 = {}, 변경 = {}", 
                email, user.getNickname(), updatedUser.getNickname());
        
        return updatedUser;
    }
    
    /**
     * 사용자의 프로필 이미지를 수정합니다.
     * 
     * @param email 수정할 사용자의 이메일
     * @param newProfileImageUrl 새로운 프로필 이미지 URL (null 가능)
     * @return 수정된 사용자 정보
     */
    @Transactional
    public User updateProfileImage(String email, String newProfileImageUrl) {
        log.info("프로필 이미지 수정 요청: email = {}", email);
        
        User user = getUserByEmail(email);
        user.updateProfileImage(newProfileImageUrl);
        
        User updatedUser = userRepository.save(user);
        log.info("프로필 이미지 수정 완료: email = {}", email);
        
        return updatedUser;
    }
    
    /**
     * 사용자의 이메일을 수정합니다.
     * 
     * @param currentEmail 수정할 사용자의 현재 이메일
     * @param newEmail 새로운 이메일 주소 (null 가능)
     * @return 수정된 사용자 정보
     */
    @Transactional
    public User updateEmail(String currentEmail, String newEmail) {
        log.info("이메일 수정 요청: currentEmail = {}", currentEmail);
        
        User user = getUserByEmail(currentEmail);
        
        // 이메일 중복 검사 (새로운 이메일이 null이 아니고, 기존과 다른 경우)
        if (newEmail != null && !newEmail.equals(user.getEmail())) {
            Optional<User> existingUser = userRepository.findByEmail(newEmail);
            if (existingUser.isPresent() && !existingUser.get().getEmail().equals(currentEmail)) {
                log.error("중복된 이메일로 변경 시도: email = {}", newEmail);
                throw new RuntimeException("이미 사용 중인 이메일입니다: " + newEmail);
            }
        }
        
        user.updateEmail(newEmail);
        User updatedUser = userRepository.save(user);
        
        log.info("이메일 수정 완료: currentEmail = {}, newEmail = {}", currentEmail, newEmail);
        return updatedUser;
    }
    
    /**
     * 사용자 계정을 비활성화합니다 (회원탈퇴).
     * 
     * 실제 데이터를 삭제하지 않고 isActive 플래그를 false로 변경하는 
     * 소프트 삭제(Soft Delete) 방식을 사용합니다.
     * 
     * @param email 탈퇴할 사용자의 이메일
     * @return 탈퇴 처리 성공 여부
     * 
     * 사용 예시:
     * boolean success = userService.deactivateUser("user@example.com");
     * if (success) {
     *     // 탈퇴 완료 처리 (토큰 무효화, 로그아웃 등)
     * }
     */
    @Transactional
    public boolean deactivateUser(String email) {
        log.info("사용자 탈퇴 요청: email = {}", email);
        
        try {
            // Repository의 소프트 삭제 메서드 사용 (성능 최적화)
            int updatedRows = userRepository.softDeleteByEmail(email);
            
            if (updatedRows > 0) {
                log.info("사용자 탈퇴 처리 완료: email = {}", email);
                return true;
            } else {
                log.warn("탈퇴 처리 실패 - 사용자를 찾을 수 없거나 이미 비활성화됨: email = {}", email);
                return false;
            }
            
        } catch (Exception e) {
            log.error("사용자 탈퇴 처리 중 오류 발생: email = {}, error = {}", email, e.getMessage(), e);
            throw new RuntimeException("탈퇴 처리 중 오류가 발생했습니다.", e);
        }
    }
    
    /**
     * 비활성화된 사용자 계정을 재활성화합니다.
     * 
     * 관리자 권한으로 탈퇴한 사용자를 복구하거나,
     * 사용자가 탈퇴를 철회하는 경우에 사용됩니다.
     * 
     * @param email 재활성화할 사용자의 이메일
     * @return 재활성화된 사용자 정보
     */
    @Transactional
    public User reactivateUser(String email) {
        log.info("사용자 계정 재활성화 요청: email = {}", email);
        
        // 비활성화된 사용자도 포함하여 조회
        User user = userRepository.findByEmailIncludingInactive(email)
                .orElseThrow(() -> {
                    log.error("재활성화할 사용자를 찾을 수 없음: email = {}", email);
                    return new RuntimeException("사용자를 찾을 수 없습니다: " + email);
                });
        
        // 이미 활성화된 사용자인 경우
        if (user.isActive()) {
            log.warn("이미 활성화된 사용자 재활성화 시도: email = {}", email);
            throw new RuntimeException("이미 활성화된 사용자입니다: " + email);
        }
        
        user.activate();
        User reactivatedUser = userRepository.save(user);
        
        log.info("사용자 계정 재활성화 완료: email = {}", email);
        return reactivatedUser;
    }
    
    /**
     * 활성화된 전체 사용자 수를 조회합니다.
     * 
     * 대시보드나 통계 페이지에서 사용됩니다.
     * 
     * @return 활성화된 사용자 총 개수
     */
    public long getActiveUserCount() {
        long count = userRepository.countActiveUsers();
        log.debug("활성화된 사용자 수 조회: {} 명", count);
        return count;
    }
    
    /**
     * 특정 기간 동안의 신규 가입자 수를 조회합니다.
     * 
     * @param startDate 조회 시작일
     * @param endDate 조회 종료일
     * @return 해당 기간의 신규 가입자 수
     */
    public long getNewUserCount(LocalDateTime startDate, LocalDateTime endDate) {
        if (startDate.isAfter(endDate)) {
            throw new IllegalArgumentException("시작일이 종료일보다 늦을 수 없습니다.");
        }
        
        long count = userRepository.countByCreatedAtBetween(startDate, endDate);
        log.debug("신규 가입자 수 조회: 기간 = {} ~ {}, 결과 = {} 명", startDate, endDate, count);
        
        return count;
    }
    
    /**
     * 사용자 생성 시 입력값 검증을 수행하는 private 메서드
     * 
     * @param email 이메일
     * @param nickname 닉네임
     * @throws IllegalArgumentException 유효하지 않은 입력값인 경우
     */
    private void validateUserCreationInput(String email, String nickname) {
        if (email == null || email.trim().isEmpty()) {
            throw new IllegalArgumentException("이메일은 필수입니다.");
        }
        if (nickname == null || nickname.trim().isEmpty()) {
            throw new IllegalArgumentException("닉네임은 필수입니다.");
        }
        if (nickname.length() > 50) {
            throw new IllegalArgumentException("닉네임은 50자를 초과할 수 없습니다.");
        }
    }
}