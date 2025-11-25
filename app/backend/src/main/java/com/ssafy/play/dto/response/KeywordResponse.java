package com.ssafy.play.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Builder
@Getter
@AllArgsConstructor
public class KeywordResponse {
    private List<String> keywords;
}
