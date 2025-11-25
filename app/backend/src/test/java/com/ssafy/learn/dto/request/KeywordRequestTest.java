package com.ssafy.learn.dto.request;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.*;
import static org.junit.jupiter.api.Assertions.*;

@DisplayName("키워도 요청 객체는")
class KeywordRequestTest {

    @Test
    @DisplayName("잘못된 난이도 선택 시, 예외가 발생한다.")
    void throwRestClientExceptionWhenCreateIllegalDifficulty() {
        assertThatThrownBy(() -> KeywordRequest.builder()
                .count(10)
                .category("entertainment")
                .subCategory("subcategory")
                .difficulty("Illegal-Difficulty")
                .build()
        ).isInstanceOf(RuntimeException.class);
    }

}