package com.ssafy.learn.service;

import com.ssafy.common.enums.NewsCategory;
import com.ssafy.ipaScore.domain.IpaCode;
import com.ssafy.ipaScore.domain.IpaScore;
import com.ssafy.ipaScore.repository.IpaScoreRepository;
import com.ssafy.learn.domain.LearningHistory;
import com.ssafy.learn.dto.response.StatisticsResponse;
import com.ssafy.learn.repository.LearningHistoryRepository;
import com.ssafy.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LearningHistoryService {

    private final LearningHistoryRepository learningHistoryRepository;
    private final IpaScoreRepository ipaScoreRepository;

    @Transactional(readOnly = true)
    public StatisticsResponse getStatistics(User user) {
        // 사용자 전체 학습 이력 조회
        List<LearningHistory> histories = learningHistoryRepository
                .findByMemberId(user.getId())
                .stream()
                .sorted(Comparator.comparing(LearningHistory::getCreatedAt).reversed())
                .toList();

        if (histories.isEmpty()) {
            return StatisticsResponse.builder()
                    .ipaScores(Collections.emptyList())
                    .avgScores(new StatisticsResponse.AvgScoresDto())
                    .recentTotalScores(Collections.emptyList())
                    .newsCategoryScores(Collections.emptyList())
                    .build();
        }

        List<LearningHistory> recentHistories = histories.stream().limit(10).toList();

        // 음소별 min, max 값
        Map<IpaCode, List<Double>> phonemeScores = new EnumMap<>(IpaCode.class);
        for (LearningHistory h : recentHistories) {
            ipaScoreRepository.findByLearningHistoryId(h.getId()).ifPresent(ipa -> {
                for (IpaCode code : IpaCode.values()) {
                    Double score = extractScore(ipa, code);
                    if (score != null) {
                        phonemeScores.computeIfAbsent(code, k -> new ArrayList<>()).add(score);
                    }
                }
            });
        }

        List<StatisticsResponse.PhonemeScoreDto> ipaScores = new ArrayList<>();

        for (IpaCode code : IpaCode.values()) {
            List<Double> list = phonemeScores.getOrDefault(code, Collections.emptyList());

            double min, max;
            if (list.isEmpty()) {
                min = -1.0;
                max = -1.0;
            } else {
                min = list.stream().mapToDouble(Double::doubleValue).min().orElse(-1.0);
                max = list.stream().mapToDouble(Double::doubleValue).max().orElse(-1.0);
            }
            StatisticsResponse.PhonemeScoreDto dto = StatisticsResponse.PhonemeScoreDto.builder()
                    .ipa(code.getIpa())
                    .minScore(min)
                    .maxScore(max)
                    .build();

            ipaScores.add(dto);
        }


        // 각 평균 점수
        double phonemesAvg = histories.stream().mapToDouble(LearningHistory::getPronunciationScore).average().orElse(0.0);
        double grammarAvg = histories.stream().mapToDouble(LearningHistory::getGrammarScore).average().orElse(0.0);
        double contextAvg = histories.stream().mapToDouble(LearningHistory::getContextCheckScore).average().orElse(0.0);
        double wordUsageAvg = histories.stream().mapToDouble(LearningHistory::getKeywordUsageScore).average().orElse(0.0);

        StatisticsResponse.AvgScoresDto avgScores = StatisticsResponse.AvgScoresDto.builder()
                .phonemesAvgScore(phonemesAvg)
                .grammarAvgScore(grammarAvg)
                .contextCheckAvgScore(contextAvg)
                .keywordUsageAvgScore(wordUsageAvg)
                .build();

        // 최근 10개 기록에 대한 토탈 점수
        List<StatisticsResponse.RecentTotalScoreDto> recentTotalScores = recentHistories.stream()
                .map(h -> {
                    StatisticsResponse.RecentTotalScoreDto dto = StatisticsResponse.RecentTotalScoreDto.builder()
                            .date(h.getCreatedAt().toLocalDate().toString())
                            .score(h.getOverallScore())
                            .build();
                    return dto;
                })
                .toList();

        // 카테고리별 점수 합
        Map<String, Double> categoryScores = histories.stream()
                .collect(Collectors.groupingBy(
                        LearningHistory::getNewsCategory,
                        Collectors.summingDouble(LearningHistory::getOverallScore)
                ));


        List<StatisticsResponse.NewsCategoryScoreDto> newsCategoryScores = Arrays.stream(NewsCategory.values())
                .map(category -> {
                    double score = categoryScores.getOrDefault(category.getCode(), 0.0);
                    return  StatisticsResponse.NewsCategoryScoreDto.builder()
                            .category(category.getCode())
                            .score(score)
                            .build();
                })
                .toList();

        // 최근 30일 간 하루 학습 횟수
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Seoul"));
        LocalDate firstOfMonth = today.withDayOfMonth(1);
        LocalDate endOfMonth = today.withDayOfMonth(today.lengthOfMonth());

        LocalDate start = firstOfMonth.with(TemporalAdjusters.previousOrSame(DayOfWeek.SUNDAY));

        Map<LocalDate, Long> countsByDate = histories.stream()
                .collect(Collectors.groupingBy(h -> h.getCreatedAt().toLocalDate(), Collectors.counting()));

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

        List<String> dateList = new ArrayList<>();
        List<Integer> countList = new ArrayList<>();

        for (LocalDate d = start; !d.isAfter(endOfMonth); d = d.plusDays(1)) {
            if (d.isBefore(firstOfMonth)) {
                dateList.add("");
                countList.add(-1);
            } else if (d.isAfter(today)) {
              dateList.add(formatter.format(d));
              countList.add(0);
            } else {
                dateList.add(formatter.format(d));
                long cnt = countsByDate.getOrDefault(d, 0L);
                countList.add(cnt == 0L ? 0 : (int) cnt);
            }
        }

        while (countList.size() < 42) {
            countList.add(-1);
        }

        StatisticsResponse.LearningDateDto learningDates = StatisticsResponse.LearningDateDto.builder()
                .date(dateList)
                .count(countList)
                .build();

        return StatisticsResponse.builder()
                .ipaScores(ipaScores)
                .avgScores(avgScores)
                .recentTotalScores(recentTotalScores)
                .newsCategoryScores(newsCategoryScores)
                .learningDates(learningDates)
                .build();
    }

    private Double extractScore(IpaScore ipa, IpaCode code) {
        return switch (code) {
            case AA -> ipa.getAaScore();
            case AE -> ipa.getAeScore();
            case AH -> ipa.getAhScore();
            case AO -> ipa.getAoScore();
            case AW -> ipa.getAwScore();
            case AY -> ipa.getAyScore();
            case EH -> ipa.getEhScore();
            case ER -> ipa.getErScore();
            case EY -> ipa.getEyScore();
            case IH -> ipa.getIhScore();
            case IY -> ipa.getIyScore();
            case OW -> ipa.getOwScore();
            case OY -> ipa.getOyScore();
            case UH -> ipa.getUhScore();
            case UW -> ipa.getUwScore();
            case B -> ipa.getBScore();
            case CH -> ipa.getChScore();
            case D -> ipa.getDScore();
            case DH -> ipa.getDhScore();
            case F -> ipa.getFScore();
            case G -> ipa.getGScore();
            case HH -> ipa.getHhScore();
            case JH -> ipa.getJhScore();
            case K -> ipa.getKScore();
            case L -> ipa.getLScore();
            case M -> ipa.getMScore();
            case N -> ipa.getNScore();
            case NG -> ipa.getNgScore();
            case P -> ipa.getPScore();
            case R -> ipa.getRScore();
            case S -> ipa.getSScore();
            case SH -> ipa.getShScore();
            case T -> ipa.getTScore();
            case TH -> ipa.getThScore();
            case V -> ipa.getVScore();
            case W -> ipa.getWScore();
            case Y -> ipa.getYScore();
            case Z -> ipa.getZScore();
            case ZH -> ipa.getZhScore();
        };
    }
}
