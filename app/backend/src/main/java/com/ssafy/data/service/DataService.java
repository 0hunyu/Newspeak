package com.ssafy.data.service;

import com.ssafy.data.dto.NewsDataDTO;
import com.ssafy.data.dto.request.KeywordsSaveRequest;
import com.ssafy.data.dto.request.KeywordsSaveRequest.KeywordDto;
import com.ssafy.data.repository.DataRepository;
import com.ssafy.keyword.service.KeywordFilterService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class DataService {

    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final DataRepository dataRepository;

    private final KeywordFilterService keywordFilterService;

    public void sendNewsData(String category, NewsDataDTO newsData) {
        String topicName = "news-" + category.toLowerCase();
        
        try {
            kafkaTemplate.send(topicName, newsData);
            log.info("뉴스 데이터 전송 성공 - 토픽: {}", topicName);
        } catch (Exception e) {
            log.error("뉴스 데이터 전송 실패 - 토픽: {}", topicName, e);
            throw new RuntimeException("Kafka 뉴스 데이터 전송 실패", e);
        }
    }

    /**
     * 핫 키워드 저장을 수행합니다.<br>
     * - 단, 저장 전 데이터베이스에 존재하는 키워드만 필터링하여 저장을 진행합니다.
     * @param request
     */
    public void saveKeyword(KeywordsSaveRequest request) {
        KeywordsSaveRequest filteredRequest = KeywordsSaveRequest.builder()
                .category(request.getCategory())
                .keywords(getExistsKeywords(request.getKeywords()))
                .build();

        dataRepository.saveKeywords(filteredRequest);
    }

    /**
     * 데이터베이스에 존재하는 단어에 대한 요청인지 필터링을 수행합니다.
     * @param keywordDtos
     * @return 데이터베이스에 존재하는 단어 저장 요청 객체
     */
    private List<KeywordDto> getExistsKeywords(List<KeywordDto> keywordDtos) {
        List<String> texts = keywordDtos.stream().map(KeywordDto::getKeyword).toList();
        List<String> filteredKeywords = keywordFilterService.filterValidKeywords(texts);

        return keywordDtos.stream()
                .filter(keywordDto -> filteredKeywords.contains(keywordDto.getKeyword()))
                .toList();
    }
}