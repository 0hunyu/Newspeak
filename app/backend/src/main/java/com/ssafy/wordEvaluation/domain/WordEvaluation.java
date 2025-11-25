package com.ssafy.wordEvaluation.domain;

import com.ssafy.common.domain.BaseTimeEntity;
import com.ssafy.keyword.domain.Keyword;
import com.ssafy.learn.domain.LearningHistory;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@SuperBuilder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Getter
@Setter
@ToString
public class WordEvaluation extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column
    private Double score;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "learning_history_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private LearningHistory learningHistory;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "keyword_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private Keyword keyword;
}
