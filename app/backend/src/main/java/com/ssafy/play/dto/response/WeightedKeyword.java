package com.ssafy.play.dto.response;

import lombok.Builder;

@Builder
public record WeightedKeyword(
    String keyword,
    Integer count
) {
}
