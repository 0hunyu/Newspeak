package com.ssafy.ipaScore.domain;

import com.ssafy.learn.domain.LearningHistory;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.DynamicInsert;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@ToString
@Getter @Setter
@SuperBuilder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@DynamicInsert
@Entity
public class IpaScore {

    @Id
    @GeneratedValue(strategy = jakarta.persistence.GenerationType.IDENTITY)
    @Column(name = "ipa_score_id", updatable = false)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "learning_history_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    private LearningHistory learningHistory;

    @Column(name = "aa_score")
    private Double aaScore;

    @Column(name = "ae_score")
    private Double aeScore;

    @Column(name = "ah_score")
    private Double ahScore;

    @Column(name = "ao_score")
    private Double aoScore;

    @Column(name = "aw_score")
    private Double awScore;

    @Column(name = "ay_score")
    private Double ayScore;

    @Column(name = "eh_score")
    private Double ehScore;

    @Column(name = "er_score")
    private Double erScore;

    @Column(name = "ey_score")
    private Double eyScore;

    @Column(name = "ih_score")
    private Double ihScore;

    @Column(name = "iy_score")
    private Double iyScore;

    @Column(name = "ow_score")
    private Double owScore;

    @Column(name = "oy_score")
    private Double oyScore;

    @Column(name = "uh_score")
    private Double uhScore;

    @Column(name = "uw_score")
    private Double uwScore;

    @Column(name = "b_score")
    private Double bScore;

    @Column(name = "ch_score")
    private Double chScore;

    @Column(name = "d_score")
    private Double dScore;

    @Column(name = "dh_score")
    private Double dhScore;

    @Column(name = "f_score")
    private Double fScore;

    @Column(name = "g_score")
    private Double gScore;

    @Column(name = "hh_score")
    private Double hhScore;

    @Column(name = "jh_score")
    private Double jhScore;

    @Column(name = "k_score")
    private Double kScore;

    @Column(name = "l_score")
    private Double lScore;

    @Column(name = "m_score")
    private Double mScore;

    @Column(name = "n_score")
    private Double nScore;

    @Column(name = "ng_score")
    private Double ngScore;

    @Column(name = "p_score")
    private Double pScore;

    @Column(name = "r_score")
    private Double rScore;

    @Column(name = "s_score")
    private Double sScore;

    @Column(name = "sh_score")
    private Double shScore;

    @Column(name = "t_score")
    private Double tScore;

    @Column(name = "th_score")
    private Double thScore;

    @Column(name = "v_score")
    private Double vScore;

    @Column(name = "w_score")
    private Double wScore;

    @Column(name = "y_score")
    private Double yScore;

    @Column(name = "z_score")
    private Double zScore;

    @Column(name = "zh_score")
    private Double zhScore;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
