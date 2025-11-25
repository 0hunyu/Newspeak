package com.ssafy.common.enums;

import lombok.Getter;

/**
 * 뉴스 카테고리 열거형
 * 
 * 시스템에서 사용하는 뉴스 카테고리를 정의합니다.
 * 각 카테고리는 영문 코드와 한글 이름을 가집니다.
 */
@Getter
public enum NewsCategory {
    BUSINESS("비즈니스"),
    ENTERTAINMENT("연예"),
    POLITICS("정치"),
    SPORTS("스포츠"),
    TECHNOLOGY("기술"),
    WORLD("세계");

    private final String name;

    NewsCategory(String name) {
        this.name = name;
    }

    /**
     * 열거형 코드명 반환
     * @return 영문 코드 (예: "POLITICS")
     */
    public String getCode() {
        return this.name();
    }
}