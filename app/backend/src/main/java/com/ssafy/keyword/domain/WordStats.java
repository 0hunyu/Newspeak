package com.ssafy.keyword.domain;

import com.ssafy.common.domain.BaseTimeEntity;
import com.ssafy.user.entity.User;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@SuperBuilder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Getter
@ToString
@Table(
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "WORDSTATS_USER_KEYWORD_UNIQUE",
                        columnNames = {"user_id", "keyword_id"}
                )
        }
)
public class WordStats extends BaseTimeEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "keyword_id", nullable = false, foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private Keyword keyword;

    @Column(nullable = false)
    private Integer attempt;

    @Column(nullable = false)
    private Double averageScore;
}
