package com.ssafy.keyword.repository;

import com.ssafy.keyword.domain.WordStats;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface WordStatsRepository extends JpaRepository<WordStats, Long> {

    @Modifying
    @Query(
            value = """
                    INSERT INTO word_stats (user_id, keyword_id, attempt, average_score, created_at, updated_at)
                        VALUES (:userId, :keywordId, 1, :score, now(), now())
                    ON CONFLICT (user_id, keyword_id)
                    DO UPDATE SET 
                        attempt = word_stats.attempt + 1,
                        average_score = ROUND((word_stats.average_score * word_stats.attempt + :score) / (word_stats.attempt + 1)),
                        updated_at = now();
                    """,
            nativeQuery = true
    )
    void upsertWordStats(Long userId, Long keywordId, Double score);

}