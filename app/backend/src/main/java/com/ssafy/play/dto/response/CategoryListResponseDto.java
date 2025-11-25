package com.ssafy.play.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

/**
 * 카테고리 목록 조회 API 응답 DTO
 */
@Getter
@Builder
public class CategoryListResponseDto {
    
    private List<CategoryItem> categories;

    /**
     * 개별 카테고리 정보를 담는 내부 클래스
     */
    @Getter
    @Builder
    public static class CategoryItem {
        private String code;
        private String name;
    }
}