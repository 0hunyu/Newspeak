package com.ssafy.keyword.service;

import com.ssafy.keyword.domain.Keyword;
import com.ssafy.keyword.repository.KeywordRepository;
import com.ssafy.keyword.repository.WordbookRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class WordbookSaveService {

    private final WordbookRepository wordbookRepository;
    private final KeywordRepository keywordRepository;

    public int saveFromTexts(Long userId, List<String> text) {
        Long[] keywordIds = keywordRepository.findKeywordByTxtIn(text).stream().map(Keyword::getId).toArray(Long[]::new);
        return wordbookRepository.bulkInsert(userId, keywordIds);
    }
}
