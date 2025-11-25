package com.ssafy.shadowing.repository;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Repository;

import java.util.*;

@Repository
@RequiredArgsConstructor
public class ShadowingRepository {

    private final StringRedisTemplate stringRedisTemplate;
    private final ObjectMapper objectMapper;

    public void replaceCategory(String category, Map<String, String> fieldToJson) {
        stringRedisTemplate.delete(itemsKey(category));

        if (!fieldToJson.isEmpty()) {
            stringRedisTemplate.opsForHash().putAll(itemsKey(category), new HashMap<>(fieldToJson));
        }

        stringRedisTemplate.opsForSet().add(categoriesKey(), category);
    }

    public Set<String> findAllCategories() {
        Set<String> categories = stringRedisTemplate.opsForSet().members(categoriesKey());
        return (categories == null) ? Set.of() : categories;
    }

    public List<String> findAllArticleJsonByCategory(String category) {
        Map<Object, Object> map = stringRedisTemplate.opsForHash().entries(itemsKey(category));
        if (map.isEmpty()) return List.of();

        List<String> values = new ArrayList<>();
        for (Object v : map.values()) values.add(String.valueOf(v));
        return values;
    }

    public String toJson(Object o) {
        try {
            return objectMapper.writeValueAsString(o);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("JSON error ", e);
        }
    }

    private String itemsKey(String category) { return "news:%s:items".formatted(category); }
    private String categoriesKey() { return "news:categories"; }
}
