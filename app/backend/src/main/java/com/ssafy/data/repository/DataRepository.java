package com.ssafy.data.repository;

import com.ssafy.data.dto.request.KeywordsSaveRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Repository;

import java.util.Map;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class DataRepository {

    private final StringRedisTemplate stringRedisTemplate;

    public void saveKeywords(KeywordsSaveRequest request) {
        String redisKey = request.getCategory().toUpperCase();

        stringRedisTemplate.delete(redisKey);

        Map<String, String> keywordMap = request.getKeywords().stream()
                .collect(Collectors.toMap(
                        KeywordsSaveRequest.KeywordDto::getKeyword,
                        dto -> String.valueOf(dto.getCount())
                ));

        stringRedisTemplate.opsForHash().putAll(redisKey, keywordMap);
    }
}
