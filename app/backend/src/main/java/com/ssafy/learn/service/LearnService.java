package com.ssafy.learn.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.ssafy.ipaScore.domain.IpaCode;
import com.ssafy.ipaScore.domain.IpaScore;
import com.ssafy.ipaScore.domain.IpaScoreMapper;
import com.ssafy.ipaScore.repository.IpaScoreRepository;
import com.ssafy.keyword.domain.Keyword;
import com.ssafy.keyword.repository.KeywordRepository;
import com.ssafy.keyword.service.WordStatsSaveService;
import com.ssafy.keyword.service.command.WordStatsSaveCommand;
import com.ssafy.learn.domain.LearningHistory;
import com.ssafy.learn.dto.request.AnswerSubmitRequest;
import com.ssafy.learn.dto.response.AnswerSubmitResponse;
import com.ssafy.learn.dto.response.EvaluationResponse;
import com.ssafy.learn.repository.LearningHistoryRepository;
import com.ssafy.user.entity.User;
import com.ssafy.wordEvaluation.domain.WordEvaluation;
import com.ssafy.wordEvaluation.repository.WordEvaluationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;
import java.util.stream.Collectors;


@Service
@RequiredArgsConstructor
public class LearnService {

    private final LearningHistoryRepository learningHistoryRepository;
    private final IpaScoreRepository ipaScoreRepository;
    private final WordEvaluationRepository wordEvaluationRepository;
    private final KeywordRepository keywordRepository;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    private final WordStatsSaveService wordStatsSaveService;

    @Value("http://ai-judge-api:8000")
//    @Value("http://127.0.0.1:8000")
    private String fastApiBaseUrl;

    public AnswerSubmitResponse answerSubmit(AnswerSubmitRequest request, User user) {
        try {
            String url = fastApiBaseUrl + "/evaluation";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            MultiValueMap<String, Object> body = createFromData(request);
            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, requestEntity, String.class);
            System.out.println(response.getBody());

            ObjectMapper mapper = objectMapper.copy();
            mapper.setPropertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE);

            EvaluationResponse jsonData = mapper.readValue(response.getBody(), EvaluationResponse.class);

            LearningHistory learningHistory = learningHistoryRepository.save(LearningHistory.builder()
                             .newsCategory(request.getNewsCategory())
                             .overallScore(jsonData.getOverallScore())
                             .pronunciationScore(jsonData.pronunciationScore())
                             .contextCheckScore(jsonData.getContextCheck().getScore())
                             .grammarScore(jsonData.getGrammarCheck().getScore())
                             .keywordUsageScore(jsonData.getWordUsage().getUsageRate())
                             .member(user)
                             .build());

            Map<IpaCode, Double> averages = calculateAverages(jsonData.getWordAnalysis());
            IpaScore ipaScore = IpaScoreMapper.fromAverages(averages);
            ipaScore.setLearningHistory(learningHistory);

            ipaScoreRepository.save(ipaScore);

            saveWordEvaluation(learningHistory, jsonData, request.getWords(), user.getId());

            return AnswerSubmitResponse.builder()
                    .jsonData(jsonData)
                    .build();

        } catch (IOException e){
           throw new RuntimeException("FAST API요청 실패"+e.getMessage());
        }

    }

    public MultiValueMap<String,Object> createFromData(AnswerSubmitRequest request) throws IOException {
        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", new MultipartFileResource(request.getSpeechAnswer()));

        for(String word : request.getWords()){
            body.add("words", word);
        }
        body.add("keyword",request.getKeyword());
        return body;
    }

    private static class MultipartFileResource extends InputStreamResource {
        private final String fileName;
        private final long size;

        public MultipartFileResource(MultipartFile multipartFile) throws IOException {
            super(multipartFile.getInputStream());
            this.fileName = multipartFile.getOriginalFilename();
            this.size = multipartFile.getSize();
        }

        @Override
        public String getFilename() {
            return this.fileName;
        }

        @Override
        public long contentLength() {
            return this.size;
        }

    }

    public Map<IpaCode, Double> calculateAverages(List<EvaluationResponse.WordAnalysis> analyses) {
        Map<IpaCode, List<Double>> scoresMap = new EnumMap<>(IpaCode.class);

        for (EvaluationResponse.WordAnalysis wa : analyses) {
            for (EvaluationResponse.Phoneme ps : wa.getPhonemes()) {
                IpaCode.safeFromIpa(ps.getTarget()).ifPresent(code -> {
                    scoresMap.computeIfAbsent(code, k -> new ArrayList<>())
                            .add(ps.getScore());
                });
            }
        }

        Map<IpaCode, Double> averages = new EnumMap<>(IpaCode.class);
        for (Map.Entry<IpaCode, List<Double>> entry : scoresMap.entrySet()) {
            double avg = entry.getValue().stream()
                    .mapToDouble(Double::doubleValue)
                    .average()
                    .orElse(0.0);
            averages.put(entry.getKey(), avg);
        }

        return averages;
    }

    private void saveWordEvaluation(LearningHistory learningHistory,
                                    EvaluationResponse jsonData, List<String> words, Long userId) {
        Map<String, List<Double>> scoreListByAnswer = Optional.ofNullable(jsonData.getWordAnalysis())
                .orElseGet(Collections::emptyList)
                .stream()
                .filter(w -> w.getAnswer() != null && !w.getAnswer().isBlank())
                .collect(Collectors.toMap(
                        w -> w.getAnswer().trim().toLowerCase(Locale.ROOT),
                        w -> new ArrayList<>(List.of(Optional.ofNullable(w.getScore()).orElse(0.0))),
                        (list1, list2) -> {
                            list1.addAll(list2);
                            return list1;
                        }
                ));

        if (words == null || words.isEmpty() || scoreListByAnswer.isEmpty()) return;

        for (String word : words) {
            if (word == null || word.isBlank()) continue;

            String normalized = word.trim().toLowerCase(Locale.ROOT);
            List<Double> scores = scoreListByAnswer.get(normalized);
            if (scores == null || scores.isEmpty()) continue;

            keywordRepository.findByTxtIgnoreCase(word.trim()).ifPresent(keyword -> {
                for (Double score : scores) {
                    insertWordEvaluation(learningHistory, keyword, score, userId);
                }
            });
        }
    }

    private void insertWordEvaluation(LearningHistory history, Keyword keyword, Double score, Long userId) {
        WordEvaluation we = WordEvaluation.builder()
                .learningHistory(history)
                .keyword(keyword)
                .score(score)
                .build();

        wordEvaluationRepository.save(we);
        wordStatsSaveService.applyWordStats(WordStatsSaveCommand.builder()
                        .userId(userId)
                        .datas(List.of(WordStatsSaveCommand.WordStatsSaveData.builder()
                                .text(keyword.getTxt())
                                .score(score)
                            .build()))
                .build());
    }
}