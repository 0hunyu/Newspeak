package com.ssafy.user.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * 사용자 정보를 저장하는 JPA 엔티티 클래스
 * 
 * 이 엔티티는 카카오 OAuth2 로그인을 통해 가입한 사용자들의 정보를 관리합니다.
 * 데이터베이스의 'users' 테이블과 매핑되며, 사용자의 기본 정보와 
 * 카카오 연동 정보를 포함합니다.
 * 
 * 주요 필드:
 * - id: 시스템 내부 고유 식별자 (Primary Key, Auto Increment)
 * - email: 카카오에서 제공받은 이메일 (필수)
 * - nickname: 사용자 닉네임
 * - profileImageUrl: 프로필 이미지 URL
 * - isActive: 계정 활성화 상태
 * - createdAt: 회원가입 시간
 * - updatedAt: 정보 수정 시간
 * 
 * 비즈니스 규칙:
 * - 이메일은 카카오에서 무조건 제공받으며 유니크해야 함
 * - 회원탈퇴 시 실제 삭제가 아닌 isActive를 false로 변경하는 소프트 삭제 적용
 * - 생성/수정 시간은 자동으로 관리됨
 */
@Entity
@Table(name = "users", indexes = {
    @Index(name = "idx_email", columnList = "email", unique = true)
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class User {
    
    /**
     * 데이터베이스 기본키 (Primary Key)
     * 
     * 자동 증가하는 Long 타입의 고유 식별자입니다.
     * 내부 시스템에서만 사용되며, 외부 API에는 노출되지 않습니다.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;
    
    
    /**
     * 사용자 이메일 주소
     * 
     * 카카오 로그인을 통해 무조건 제공받는 이메일입니다.
     * 시스템에서 사용자를 식별하는 주요 키로 사용되며, JWT 토큰의 subject에 저장됩니다.
     * 
     * 용도: 사용자 식별, 알림 발송, 인증 등
     */
    @Column(name = "email", nullable = false, unique = true, length = 100)
    private String email;
    
    /**
     * 사용자 닉네임
     * 
     * 카카오에서 제공받은 닉네임이며, 사용자가 수정할 수 있습니다.
     * 애플리케이션 내에서 사용자를 표시할 때 사용됩니다.
     * 
     * 기본값: "카카오사용자" (카카오에서 닉네임을 제공하지 않는 경우)
     */
    @Column(name = "nickname", nullable = false, length = 50)
    private String nickname;
    
    /**
     * 사용자 프로필 이미지 URL
     * 
     * 카카오에서 제공받은 프로필 이미지의 URL입니다.
     * 사용자가 이미지를 설정하지 않았거나 제공하지 않을 수 있으므로 nullable = true입니다.
     * 
     * 참고: 카카오 프로필 이미지는 일정 기간 후 URL이 변경될 수 있습니다.
     */
    @Column(name = "profile_image_url", columnDefinition = "TEXT")
    private String profileImageUrl;
    
    /**
     * 사용자 레이팅 점수
     * 
     * 게임 결과에 따른 사용자의 레이팅 점수입니다.
     * 초기값은 0점으로 설정됩니다.
     * 
     * 용도: 매치메이킹, 랭킹 시스템, 실력 측정 등
     */
    @Column(name = "rating", nullable = false)
    @Builder.Default
    private Integer rating = 0;
    
    /**
     * 계정 활성화 상태
     * 
     * true: 활성화된 계정 (정상적으로 서비스 이용 가능)
     * false: 비활성화된 계정 (탈퇴, 정지 등)
     * 
     * 회원탈퇴 시 실제 데이터를 삭제하지 않고 이 플래그를 false로 변경하는
     * 소프트 삭제(Soft Delete) 방식을 사용합니다.
     */
    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;
    
    /**
     * 회원가입 시간
     * 
     * 사용자가 처음 시스템에 가입한 시간을 자동으로 기록합니다.
     * @CreationTimestamp 어노테이션으로 엔티티 생성 시 자동 설정됩니다.
     * 
     * 용도: 가입일 조회, 통계 분석, 감사(Audit) 등
     */
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    /**
     * 정보 수정 시간
     * 
     * 사용자 정보가 마지막으로 수정된 시간을 자동으로 기록합니다.
     * @UpdateTimestamp 어노테이션으로 엔티티 수정 시 자동 업데이트됩니다.
     * 
     * 용도: 최종 수정일 조회, 데이터 동기화, 감사(Audit) 등
     */
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    /**
     * 닉네임을 업데이트하는 비즈니스 메서드
     * 
     * 단순한 setter 대신 의미가 명확한 메서드명을 사용합니다.
     * 닉네임 변경 시 추가적인 비즈니스 로직(예: 유효성 검증, 이력 저장 등)을
     * 이 메서드에 포함시킬 수 있습니다.
     * 
     * @param nickname 새로운 닉네임 (null이나 빈 문자열 불가)
     * @throws IllegalArgumentException 유효하지 않은 닉네임인 경우
     */
    public void updateNickname(String nickname) {
        if (nickname == null || nickname.trim().isEmpty()) {
            throw new IllegalArgumentException("닉네임은 비어있을 수 없습니다.");
        }
        if (nickname.length() > 50) {
            throw new IllegalArgumentException("닉네임은 50자를 초과할 수 없습니다.");
        }
        this.nickname = nickname.trim();
    }
    
    /**
     * 프로필 이미지 URL을 업데이트하는 비즈니스 메서드
     * 
     * @param profileImageUrl 새로운 프로필 이미지 URL (null 허용)
     */
    public void updateProfileImage(String profileImageUrl) {
        this.profileImageUrl = profileImageUrl;
    }
    
    /**
     * 이메일 주소를 업데이트하는 비즈니스 메서드
     * 
     * @param email 새로운 이메일 주소 (null 허용)
     */
    public void updateEmail(String email) {
        this.email = email;
    }
    
    /**
     * 계정을 비활성화하는 비즈니스 메서드 (소프트 삭제)
     * 
     * 회원탈퇴나 계정 정지 시 사용됩니다.
     * 실제 데이터를 삭제하지 않고 isActive 플래그만 변경하여
     * 데이터 복구나 분석이 가능하도록 합니다.
     * 
     * 탈퇴 후에도 다른 사용자가 동일한 email을 사용하는 것을 방지하기 위해
     * 데이터는 보존합니다.
     */
    public void deactivate() {
        this.isActive = false;
    }
    
    /**
     * 계정을 재활성화하는 비즈니스 메서드
     * 
     * 관리자가 정지된 계정을 복구하거나, 사용자가 탈퇴를 철회하는 경우 사용됩니다.
     */
    public void activate() {
        this.isActive = true;
    }
    
    /**
     * 계정이 활성화 상태인지 확인하는 메서드
     * 
     * @return 활성화 상태이면 true, 그렇지 않으면 false
     */
    public boolean isActive() {
        return this.isActive != null && this.isActive;
    }
}