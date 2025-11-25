package com.ssafy.play.repository;

import com.ssafy.play.dto.response.WeightedKeyword;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.BoundHashOperations;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Repository;

import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class PlayRepository {

    private final StringRedisTemplate stringRedisTemplate;

    public List<WeightedKeyword> findFieldsSortedByValueDesc(String newsCategory) {
        BoundHashOperations<String, Object, Object> ops = stringRedisTemplate.boundHashOps(newsCategory);
        Map<Object, Object> entries = ops.entries();

        if (entries == null || entries.isEmpty()) {
            return Collections.emptyList();
        }

        return entries.entrySet().stream()
                .sorted(Comparator
                        .comparingInt((Map.Entry<Object, Object> e) -> parseIntSafely(e.getValue()))
                        .reversed()
                        .thenComparing(e -> String.valueOf(e.getKey())))
                .map(e -> WeightedKeyword.builder()
                        .keyword(String.valueOf(e.getKey()))
                        .count(parseIntSafely(e.getValue())).build())
                .toList();
    }

    private int parseIntSafely(Object value) {
        try {
            return Integer.parseInt(String.valueOf(value));
        } catch (Exception ignored) {
            return 0;
        }
    }
}
