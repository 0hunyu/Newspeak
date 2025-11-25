package com.ssafy.keyword.service;

import com.ssafy.keyword.domain.Keyword;
import com.ssafy.keyword.repository.KeywordRepository;
import com.ssafy.keyword.repository.WordbookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class WordbookRemoveService {

    private final KeywordRepository keywordRepository;
    private final WordbookRepository wordBookRepository;

    /**
     * 단어장의 단어를 삭제합니다.
     * @param userId userId
     * @param texts 제거하고 싶은 영단어
     * @return 삭제된 Row 수
     */
    public int remove(Long userId, List<String> texts) {
        List<Long> ids = keywordRepository.findKeywordByTxtIn(texts).stream().map(Keyword::getId).toList();
        return wordBookRepository.deleteAllBy(userId, ids);
    }

}
