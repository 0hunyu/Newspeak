package com.ssafy.keyword.service.command;

import lombok.Builder;

import java.util.List;

@Builder
public record WordStatsSaveCommand (
    Long userId,
    List<WordStatsSaveData> datas
) {

    @Builder
    public record WordStatsSaveData(
            String text,
            Double score
    ) {
    }
}
