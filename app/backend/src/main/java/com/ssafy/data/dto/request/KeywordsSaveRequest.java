package com.ssafy.data.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Builder
@Getter
public class KeywordsSaveRequest {
    private String category;
    private List<KeywordDto> keywords;

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class KeywordDto {
        private String keyword;
        private int count;
    }
}
