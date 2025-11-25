package com.ssafy.keyword.service;

import com.ssafy.keyword.domain.Keyword;
import com.ssafy.keyword.domain.Wordbook;
import com.ssafy.keyword.repository.WordbookRepository;
import com.ssafy.keyword.web.request.WordbookSearchCondition;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class WordbookSearchService {

    private final WordbookRepository wordbookRepository;

    public Page<Keyword> searchWords(Long userId, WordbookSearchCondition searchCondition, Pageable pageable) {
        if ("averageScore".equalsIgnoreCase(searchCondition.sortBy())) {
            return wordbookRepository.findAllByUserIdOrderByAvgDesc(userId, pageable).map(Wordbook::getKeyword);
        } else {
            return wordbookRepository.findAllByUserIdOrderByCreatedAtDesc(userId, pageable).map(Wordbook::getKeyword);
        }
    }

}
