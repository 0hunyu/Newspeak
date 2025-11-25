package com.ssafy.keyword.repository;

import com.ssafy.keyword.domain.Wordbook;
import com.ssafy.user.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WordbookRepository extends JpaRepository<Wordbook, Long> {

    @Query(
        value = """
            SELECT wb
            FROM Wordbook wb join fetch wb.user join fetch wb.keyword
            WHERE wb.user.id = :userId
            ORDER BY wb.createdAt DESC, wb.id DESC
        """
    )
    Page<Wordbook> findAllByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    @Query(
        value = """
            SELECT wb
            FROM Wordbook wb
            JOIN FETCH wb.user u
            JOIN FETCH wb.keyword k
            LEFT JOIN WordStats ws
                ON ws.user = u AND ws.keyword = k
            WHERE u.id = :userId
            ORDER BY COALESCE(ws.averageScore, -1) ASC, wb.createdAt DESC, wb.id DESC
        """
    )
    Page<Wordbook> findAllByUserIdOrderByAvgDesc(Long userId, Pageable pageable);


    @Modifying
    @Query("""
            DELETE FROM Wordbook w
            WHERE w.user.id = :userId and w.keyword.id in :keywordIds
    """)
    int deleteAllBy(Long userId, List<Long> keywordIds);

    @Modifying
    @Query(value = """
        INSERT INTO wordbook (user_id, keyword_id, created_at, updated_at)
        SELECT :userId, k_id, now(), now()
        FROM unnest(:keywordIds) AS t(k_id)
        ON CONFLICT (user_id, keyword_id) DO NOTHING
        """, nativeQuery = true)
    int bulkInsert(Long userId, Long[] keywordIds);

    @Query("""
        SELECT w.keyword.id
        FROM Wordbook w
        WHERE w.user.id = :userId AND w.keyword.id IN :keywordIds
    """)
    List<Long> findExistingKeywordIdsByUserId(Long userId, List<Long> keywordIds);

    Long user(User user);
}
