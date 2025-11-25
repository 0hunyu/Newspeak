package com.ssafy.play.dto.response;

import lombok.Builder;

import java.util.List;

@Builder
public record WeightedKeywordResponse (
        List<WeightedKeyword> keywords
)
{
}
