package com.ssafy.keyword.repository;

import com.ssafy.keyword.domain.Keyword;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface KeywordRepository extends JpaRepository<Keyword, Long> {

    @Query(value = """
          WITH q AS (SELECT embedding FROM keyword WHERE txt = :queryWord)
          SELECT k.*
          FROM keyword k, q
          ORDER BY k.embedding <=> q.embedding
          LIMIT :k
      """, nativeQuery = true)
    List<Keyword> findTopKSimilarByTxt(@Param("queryWord") String queryWord, @Param("k") int k);

    @Query(value = """
        SELECT k.txt
        FROM Keyword k
        WHERE k.txt IN :texts
    """)
    List<String> filterExistingTxtIn(List<String> texts);

    List<Keyword> findKeywordByTxtIn(List<String> texts);

    Optional<Keyword> findByTxtIgnoreCase(String txt);
}
