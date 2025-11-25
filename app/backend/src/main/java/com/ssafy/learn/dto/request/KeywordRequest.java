package com.ssafy.learn.dto.request;

import com.ssafy.learn.domain.Difficulty;
import jakarta.validation.constraints.NotBlank;
import lombok.Builder;
import org.apache.commons.lang3.EnumUtils;
import org.hibernate.validator.constraints.Range;
import org.springframework.web.client.RestClientException;

@Builder
public record KeywordRequest(
        @NotBlank String category,
        @NotBlank String subCategory,
        @NotBlank String difficulty,
        @Range(min = 0, max = 12) Integer count
) {

    public KeywordRequest {
        if(!EnumUtils.isValidEnumIgnoreCase(Difficulty.class, difficulty)) {
           throw new RestClientException("난이도는 [HIGH, MEDIUM, LOW] 값 중 하나만 지원합니다.");
        }

        subCategory = subCategory.replaceAll(" ", "_");
    }

    public Difficulty toDifficulty() {
        return Difficulty.valueOf(difficulty.toUpperCase());
    }
}
