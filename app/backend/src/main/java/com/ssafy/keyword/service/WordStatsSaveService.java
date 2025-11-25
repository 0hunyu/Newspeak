package com.ssafy.keyword.service;

import com.ssafy.common.util.TextNormalizer;
import com.ssafy.keyword.domain.Keyword;
import com.ssafy.keyword.repository.KeywordRepository;
import com.ssafy.keyword.repository.WordStatsRepository;
import com.ssafy.keyword.service.command.WordStatsSaveCommand;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
public class WordStatsSaveService {

    private final KeywordRepository keywordRepository;
    private final WordStatsRepository wordStatsRepository;

    /**
     * 단어뭉치에 대한 평가를 데이터베이스에 반영합니다.
     * @param command
     */
    public void applyWordStats(WordStatsSaveCommand command) {
        List<String> texts =
                TextNormalizer.whitespaceToUnderscore(command.datas().stream().map(WordStatsSaveCommand.WordStatsSaveData::text).toList());

        List<Keyword> keywords = keywordRepository.findKeywordByTxtIn(texts);
        // 텍스트와 id 매핑
        Map<String, Long> textIdMap = keywords.stream()
                .collect(Collectors.toMap(Keyword::getTxt, Keyword::getId));

        for (WordStatsSaveCommand.WordStatsSaveData data : command.datas()) {
            Long keywordId = textIdMap.get(data.text());
            if (keywordId != null) {
                wordStatsRepository.upsertWordStats(command.userId(), keywordId, data.score());
            }
        }
    }
}
