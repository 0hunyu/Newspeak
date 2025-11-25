package com.ssafy.wordEvaluation.repository;

import com.ssafy.wordEvaluation.domain.WordEvaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface WordEvaluationRepository extends JpaRepository<WordEvaluation, Long> {
}
