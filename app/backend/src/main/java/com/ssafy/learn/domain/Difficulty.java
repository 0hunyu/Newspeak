package com.ssafy.learn.domain;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.ToString;

@RequiredArgsConstructor
@Getter
@ToString
public enum Difficulty {
    HIGH("상", 50),
    MEDIUM("중", 30),
    LOW("하", 20);

    private final String description;
    private final int keywordRange; //연관어 범위
}
