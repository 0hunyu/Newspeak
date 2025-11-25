package com.ssafy.ipaScore.repository;

import com.ssafy.ipaScore.domain.IpaScore;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface IpaScoreRepository extends JpaRepository<IpaScore, Long> {

    Optional<IpaScore> findByLearningHistoryId(Long learningHistoryId);
}
