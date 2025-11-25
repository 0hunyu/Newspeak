package com.ssafy.keyword.service;

import com.ssafy.keyword.domain.Keyword;
import com.ssafy.keyword.repository.KeywordRepository;
import com.ssafy.keyword.repository.WordbookRepository;
import com.ssafy.learn.domain.Difficulty;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import com.ssafy.learn.dto.response.KeywordDetailResponse;
import com.ssafy.learn.dto.response.KeywordListResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class KeywordSearchService {

    private final KeywordRepository keywordRepository;
    private final WordbookRepository wordbookRepository;

    public List<Keyword> sampleFromTopKSimilar(String queryWord, Difficulty difficulty, int sampleSize) {
        List<Keyword> topKSimilarByTxt = keywordRepository.findTopKSimilarByTxt(queryWord.toLowerCase(), difficulty.getKeywordRange());

        if (topKSimilarByTxt.size() < sampleSize) {
            throw new IllegalArgumentException("[검색어 %s] 에 대한 집계 결과는 [요청 수 : %s 개]를 충족하지 못합니다. [집계 결과 : %s개]".formatted(queryWord, sampleSize, topKSimilarByTxt.size()));
        }

        Collections.shuffle(topKSimilarByTxt);
        return topKSimilarByTxt.subList(0, sampleSize);
    }

    public KeywordListResponse getKeywordListResponse(List<Keyword> keywords, Long userId) {
        List<Long> existingKeywordIdsByUserId = wordbookRepository.findExistingKeywordIdsByUserId(userId, keywords.stream().map(Keyword::getId).toList());

        List<KeywordDetailResponse> keywordDetailResponses = new ArrayList<>();
        for (Keyword keyword : keywords) {
            keywordDetailResponses.add(KeywordDetailResponse.from(keyword, existingKeywordIdsByUserId.contains(keyword.getId())));
        }

        return new KeywordListResponse(keywordDetailResponses);
    }

}
