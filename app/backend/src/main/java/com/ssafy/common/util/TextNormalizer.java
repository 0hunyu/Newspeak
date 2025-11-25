package com.ssafy.common.util;

import lombok.experimental.UtilityClass;

import java.util.List;

@UtilityClass
public class TextNormalizer {

    public static List<String> whitespaceToUnderscore(List<String> text) {
        return text.stream()
                .map(s -> s.trim().replaceAll("\\s+", "_"))
                .toList();
    }
}
