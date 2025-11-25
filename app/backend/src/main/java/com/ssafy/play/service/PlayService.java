package com.ssafy.play.service;

import com.ssafy.common.enums.NewsCategory;
import com.ssafy.play.dto.response.KeywordResponse;
import com.ssafy.play.dto.response.CategoryListResponseDto;
import com.ssafy.play.dto.response.WeightedKeyword;
import com.ssafy.play.dto.response.WeightedKeywordResponse;
import com.ssafy.play.repository.PlayRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 카테고리 관련 비즈니스 로직을 처리하는 서비스
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PlayService {

    private final PlayRepository playRepository;

    /**
     * 전체 뉴스 카테고리 목록을 조회합니다.
     * 
     * @return 카테고리 목록 응답 DTO
     */
    public CategoryListResponseDto getAllCategories() {
        log.info("뉴스 카테고리 목록 조회 시작");
        
        List<CategoryListResponseDto.CategoryItem> categories = Arrays.stream(NewsCategory.values())
                .map(category -> CategoryListResponseDto.CategoryItem.builder()
                        .code(category.getCode())
                        .name(category.getName())
                        .build())
                .collect(Collectors.toList());
        
        log.info("뉴스 카테고리 목록 조회 완료. 카테고리 수: {}", categories.size());
        
        return CategoryListResponseDto.builder()
                .categories(categories)
                .build();
    }

    public List<WeightedKeyword> getKeywords(String newsCategory) {
        return playRepository.findFieldsSortedByValueDesc(newsCategory);
    }
}