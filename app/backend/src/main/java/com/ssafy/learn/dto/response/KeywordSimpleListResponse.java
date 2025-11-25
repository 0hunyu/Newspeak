package com.ssafy.learn.dto.response;

import lombok.Builder;

import java.util.List;

@Builder
public record KeywordSimpleListResponse(
        List<KeywordSimpleResponse> keywords
) {
}
