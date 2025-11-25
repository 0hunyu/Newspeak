package com.ssafy.learn.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
public class StatisticsResponse {

    private List<PhonemeScoreDto> ipaScores;
    private AvgScoresDto avgScores;
    private List<RecentTotalScoreDto> recentTotalScores;
    private List<NewsCategoryScoreDto> newsCategoryScores;
    private LearningDateDto learningDates;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PhonemeScoreDto {
        private String ipa;
        private Double minScore;
        private Double maxScore;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AvgScoresDto {
        private Double phonemesAvgScore;
        private Double grammarAvgScore;
        private Double contextCheckAvgScore;
        private Double keywordUsageAvgScore;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecentTotalScoreDto {
        private String date;
        private Double score;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class NewsCategoryScoreDto {
        private String category;
        private Double score;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LearningDateDto {
        private List<String> date;
        private List<Integer> count;
    }
}
