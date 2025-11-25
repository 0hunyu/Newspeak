package com.ssafy.user.repository;

import com.ssafy.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * User 엔티티에 대한 데이터 접근 계층을 담당하는 JPA Repository 인터페이스
 * 
 * Spring Data JPA를 사용하여 User 엔티티의 CRUD 작업과 복잡한 쿼리를 처리합니다.
 * JpaRepository를 상속받아 기본적인 데이터베이스 작업을 자동으로 제공받으며,
 * 추가적으로 필요한 쿼리 메서드들을 정의합니다.
 * 
 * 제공되는 기본 메서드들 (JpaRepository로부터 상속):
 * - save(User user): 사용자 저장/수정
 * - findById(Long id): ID로 사용자 조회
 * - findAll(): 모든 사용자 조회
 * - deleteById(Long id): ID로 사용자 삭제
 * - existsById(Long id): ID 존재 여부 확인
 * - count(): 총 사용자 수 조회
 * 
 * 추가 커스텀 메서드들:
 * - 이메일을 이용한 조회
 * - 활성화 상태별 조회
 * - 닉네임 검색
 * - 가입일 기간별 조회
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    /**
     * 이메일 주소로 사용자를 조회합니다.
     * 
     * JWT 토큰의 subject에 저장되는 이메일로 사용자를 식별할 때 사용됩니다.
     * 카카오 로그인 시 중복 가입을 방지하거나, 기존 사용자인지 확인할 때도 사용됩니다.
     * 
     * @param email 조회할 이메일 주소
     * @return 조회된 사용자 정보, 없으면 Optional.empty()
     */
    Optional<User> findByEmail(String email);
    
    /**
     * 이메일의 존재 여부를 확인합니다.
     * 
     * 사용자 존재 여부만 확인하고 실제 데이터는 조회하지 않으므로
     * 성능상 findByEmail보다 효율적입니다.
     * 
     * @param email 확인할 이메일 주소
     * @return 존재하면 true, 그렇지 않으면 false
     * 
     * 사용 예시:
     * if (userRepository.existsByEmail(email)) {
     *     throw new DuplicateUserException("이미 존재하는 사용자입니다.");
     * }
     */
    boolean existsByEmail(String email);
    
    /**
     * 활성화된 모든 사용자를 조회합니다.
     * 
     * 탈퇴하지 않은 사용자들만 조회합니다.
     * 관리자 페이지나 통계 조회 시 사용됩니다.
     * 
     * @return 활성화된 사용자 목록
     * 
     * 생성되는 쿼리:
     * SELECT * FROM users WHERE is_active = true
     */
    List<User> findByIsActiveTrue();
    
    /**
     * 비활성화된 모든 사용자를 조회합니다.
     * 
     * 탈퇴한 사용자들을 조회합니다.
     * 관리자가 탈퇴 현황을 파악하거나 데이터 정리 시 사용됩니다.
     * 
     * @return 비활성화된 사용자 목록
     */
    List<User> findByIsActiveFalse();
    
    /**
     * 활성화 상태와 관계없이 이메일로 사용자를 조회합니다.
     * 
     * 탈퇴한 사용자의 정보도 조회해야 하는 경우에 사용됩니다.
     * 일반적으로는 findByEmail을 사용하되, 특별한 경우에만 이 메서드를 사용합니다.
     * 
     * @param email 조회할 이메일 주소
     * @return 조회된 사용자 정보 (활성화 상태 무관)
     */
    @Query("SELECT u FROM User u WHERE u.email = :email")
    Optional<User> findByEmailIncludingInactive(@Param("email") String email);
    
    /**
     * 닉네임으로 사용자를 검색합니다 (부분 일치).
     * 
     * 관리자 페이지에서 사용자 검색 기능에 사용됩니다.
     * 대소문자를 구분하지 않으며, 활성화된 사용자만 조회합니다.
     * 
     * @param nickname 검색할 닉네임 (부분 문자열)
     * @return 닉네임이 일치하는 활성화된 사용자 목록
     * 
     * 생성되는 쿼리:
     * SELECT * FROM users WHERE nickname LIKE '%nickname%' AND is_active = true
     */
    List<User> findByNicknameContainingIgnoreCaseAndIsActiveTrue(String nickname);
    
    /**
     * 특정 기간 동안 가입한 사용자들을 조회합니다.
     * 
     * 통계 분석이나 이벤트 대상자 조회 등에 사용됩니다.
     * 
     * @param startDate 조회 시작일 (포함)
     * @param endDate 조회 종료일 (포함)
     * @return 해당 기간에 가입한 사용자 목록
     * 
     * 사용 예시:
     * LocalDateTime startOfMonth = LocalDateTime.of(2024, 1, 1, 0, 0);
     * LocalDateTime endOfMonth = LocalDateTime.of(2024, 1, 31, 23, 59);
     * List<User> monthlyUsers = userRepository.findByCreatedAtBetween(startOfMonth, endOfMonth);
     */
    List<User> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);
    
    /**
     * 특정 날짜 이후에 정보를 수정한 사용자들을 조회합니다.
     * 
     * 데이터 동기화나 변경 사항 추적에 사용됩니다.
     * 
     * @param lastUpdateDate 기준이 되는 최종 수정일
     * @return 해당 날짜 이후 정보를 수정한 사용자 목록
     */
    List<User> findByUpdatedAtAfter(LocalDateTime lastUpdateDate);
    
    /**
     * 활성화된 사용자 수를 조회합니다.
     * 
     * 대시보드나 통계 페이지에서 현재 활성 사용자 수를 표시할 때 사용됩니다.
     * 
     * @return 활성화된 사용자의 총 개수
     * 
     * 생성되는 쿼리:
     * SELECT COUNT(*) FROM users WHERE is_active = true
     */
    @Query("SELECT COUNT(u) FROM User u WHERE u.isActive = true")
    long countActiveUsers();
    
    /**
     * 특정 기간 동안의 신규 가입자 수를 조회합니다.
     * 
     * 일일/월간 가입자 통계나 성장률 분석에 사용됩니다.
     * 
     * @param startDate 조회 시작일
     * @param endDate 조회 종료일
     * @return 해당 기간의 신규 가입자 수
     * 
     * 사용 예시:
     * LocalDateTime today = LocalDateTime.now().withTime(0, 0, 0, 0);
     * LocalDateTime tomorrow = today.plusDays(1);
     * long todaySignUps = userRepository.countByCreatedAtBetween(today, tomorrow);
     */
    @Query("SELECT COUNT(u) FROM User u WHERE u.createdAt BETWEEN :startDate AND :endDate")
    long countByCreatedAtBetween(@Param("startDate") LocalDateTime startDate, 
                                @Param("endDate") LocalDateTime endDate);
    
    /**
     * 사용자 정보를 소프트 삭제 (비활성화)합니다.
     * 
     * 실제 DELETE가 아닌 UPDATE를 통해 is_active를 false로 변경합니다.
     * 성능상 findByEmail 후 save보다 효율적입니다.
     * 
     * @param email 비활성화할 사용자 이메일
     * @return 업데이트된 행의 개수 (정상적으로 처리되면 1)
     * 
     * 사용 예시:
     * int updated = userRepository.softDeleteByEmail("user@example.com");
     * if (updated > 0) {
     *     log.info("사용자 탈퇴 처리 완료");
     * }
     */
    @Query("UPDATE User u SET u.isActive = false WHERE u.email = :email AND u.isActive = true")
    int softDeleteByEmail(@Param("email") String email);
}