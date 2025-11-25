package com.ssafy.keyword.service;

import com.ssafy.keyword.domain.Keyword;
import com.ssafy.keyword.repository.KeywordRepository;
import com.ssafy.keyword.repository.WordbookRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@DisplayName("단어장 저장 서비스는")
@ExtendWith(MockitoExtension.class)
class WordbookSaveServiceTest {

    @InjectMocks
    private WordbookSaveService wordbookSaveService;

    @Mock
    private WordbookRepository wordbookRepository;
    @Mock
    private KeywordRepository keywordRepository;

    @Test
    @DisplayName("영단어를 기반으로 단어를 추가할 수 있다.")
    void saveFromTexts() {
        //given
        List<Keyword> existingKeyword = List.of(
                Keyword.builder().id(1L).txt("korea").build(),
                Keyword.builder().id(2L).txt("Japan").build(),
                Keyword.builder().id(3L).txt("China").build()
        );
        List<String> validKeywordTexts = existingKeyword.stream().map(Keyword::getTxt).toList();

        when(keywordRepository.findKeywordByTxtIn(anyList()))
                .thenReturn(existingKeyword);

        //when
        wordbookSaveService.saveFromTexts(1L, validKeywordTexts);

        //then
        verify(wordbookRepository).save(any());
    }

}