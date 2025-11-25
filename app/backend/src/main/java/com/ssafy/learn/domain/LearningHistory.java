package com.ssafy.learn.domain;

import com.ssafy.user.entity.User;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.DynamicInsert;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@ToString
@Getter
@SuperBuilder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@DynamicInsert
@Entity
public class LearningHistory {

    @Id
    @GeneratedValue(strategy = jakarta.persistence.GenerationType.IDENTITY)
    @Column(name = "learn_history_id")
    private Long id;

    @Column(name = "news_category", nullable = false)
    private String newsCategory;

    @Column(name = "overall_score", nullable = false)
    private Double overallScore;

    @Column(name = "pronunciation_score", nullable = false)
    private Double pronunciationScore;

    @Column(name = "context_check_score", nullable = false)
    private Double contextCheckScore;

    @Column(name = "grammar_score", nullable = false)
    private Double grammarScore;

    @Column(name = "keyword_usage_score", nullable = false)
    private Double keywordUsageScore;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private User member;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
