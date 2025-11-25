package com.ssafy.keyword.service;

import com.ssafy.keyword.repository.KeywordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class KeywordFilterService {

    private final KeywordRepository keywordRepository;

    public List<String> filterValidKeywords(List<String> texts) {
        return keywordRepository.filterExistingTxtIn(texts);
    }

}
