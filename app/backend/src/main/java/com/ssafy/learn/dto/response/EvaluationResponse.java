package com.ssafy.learn.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class EvaluationResponse {

    @JsonProperty("overall_score")
    private Double overallScore;

    @JsonProperty("recognized_text")
    private RecognizedText recognizedText;

    @JsonProperty("word_analysis")
    private List<WordAnalysis> wordAnalysis;

    @JsonProperty("grammar_check")
    private GrammarCheck grammarCheck;

    @JsonProperty("context_check")
    private ContextCheck contextCheck;

    @JsonProperty("word_usage")
    private WordUsage wordUsage;
    
    @JsonProperty("reference_answer")
    private ReferenceAnswer referenceAnswer;

    private Feedback feedback;

    @Data
    public static class RecognizedText {
        private String whisper;
        private String wav2vec;
    }

    @Data
    public static class WordAnalysis {
        private String answer;
        private String submit;
        private Double score;
        private String feedback;
        private List<Phoneme> phonemes;
    }

    @Data
    public static class Phoneme {
        private String target;
        private String actual;
        private Double score;
        private String feedback;
    }

    @Data
    public static class GrammarCheck {
        private String original;
        private String corrected;
        private Double score;
        private Integer errors;
        private String feedback;
    }

    @Data
    public static class ContextCheck {
        private String original;
        private String corrected;
        private Double score;
        private Integer errors;
        private String feedback;
    }

    @Data
    public static class WordUsage {
        @JsonProperty("usage_rate")
        private Double usageRate;
        @JsonProperty("used_words")
        private List<String> usedWords;
        @JsonProperty("unused_words")
        private List<String> unusedWords;
        @JsonProperty("total_words")
        private Integer totalWords;
    }

    // TODO : 확인 후 제거
//    @Data
//    public static class UsedWord {
//        private String word;
//        private Integer count;
//    }

    @Data
    public static class ReferenceAnswer {
        private String content;
        @JsonProperty("content_ko")
        private String contentKo;
    }
    
    @Data
    public static class Feedback {
        private List<String> strengths;
        private List<String> improvements;
    }

    /** 단어별 점수 평균 */
    public double pronunciationScore() {
        if (wordAnalysis == null || wordAnalysis.isEmpty()) {
            return 0.0;
        }
        return wordAnalysis.stream()
                .mapToDouble(w -> w.getScore() != null ? w.getScore() : 0.0)
                .average()
                .orElse(0.0);
    }
}
