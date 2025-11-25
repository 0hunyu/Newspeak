package com.ssafy.keyword.repository;

import com.ssafy.keyword.domain.Keyword;
import org.assertj.core.api.Assertions;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.ArrayList;
import java.util.List;

@SpringBootTest
@Disabled
class KeywordRepositoryTest {

    @Autowired
    private KeywordRepository keywordRepository;

    @Test
    @DisplayName("DB에 존재하는 키워드는 유사도 기반 Top K 개를 조회할 수 있다.")
    void findTopKSimilarByTxt() {
        int topK = 20;
        String existingKeyword = "russia";

        List<Keyword> russia = keywordRepository.findTopKSimilarByTxt(existingKeyword, topK);

        Assertions.assertThat(russia.size()).isEqualTo(topK);
    }

    @Test
    @DisplayName("존재하는 키워드만 필터링할 수 있다.")
    void findByTxtIn() {
        List<String> invalidKeywords = List.of("Invalid Keyword", "eqiofwewzxnmcdjfq");
        List<String> validKeywords = List.of("people", "one", "korea");
        List<String> testKeywords = new ArrayList<>();

        testKeywords.addAll(invalidKeywords);
        testKeywords.addAll(validKeywords);

        List<String> result = keywordRepository.filterExistingTxtIn(testKeywords).stream().toList();

        Assertions.assertThat(result).containsOnly("people", "one", "korea");
    }

    @Test
    @DisplayName("존재하는 키워드만 조회할 수 있다.")
    void findKeywordByTxtIn() {
        List<String> invalidKeywords = List.of("Invalid Keyword", "eqiofwewzxnmcdjfq");
        List<String> validKeywords = List.of("people", "one", "korea");
        List<String> testKeywords = new ArrayList<>();

        testKeywords.addAll(invalidKeywords);
        testKeywords.addAll(validKeywords);

        List<Keyword> result = keywordRepository.findKeywordByTxtIn(testKeywords);

        Assertions.assertThat(result)
                .extracting(Keyword::getTxt)
                .containsOnly("people", "one", "korea");
    }
}
