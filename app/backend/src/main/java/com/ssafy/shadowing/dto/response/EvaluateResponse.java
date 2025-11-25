package com.ssafy.shadowing.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class EvaluateResponse {
    @JsonProperty("overall_score")
    private Double overallScore;

    @JsonProperty("recognized_text")
    private RecognizedText recognizedText;

    @JsonProperty("word_analysis")
    private List<WordAnalysis> wordAnalysis;

    private Feedback feedback;

    @Data
    public static class RecognizedText {
        @JsonProperty("whisper")
        private String script;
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
    public static class Feedback {
        private List<String> strengths;
        private List<String> improvements;
    }
}
