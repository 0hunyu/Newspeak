package com.ssafy.learn.dto.response;

import com.ssafy.keyword.domain.Keyword;
import lombok.Builder;

@Builder
public record KeywordSimpleResponse(
        String word,
        String korean,
        String ipa
) {

    public static KeywordSimpleResponse from(Keyword keyword) {
        return KeywordSimpleResponse.builder()
                    .word(keyword.getPrettyTxt())
                    .korean(keyword.getTxtKo())
                    .ipa(keyword.getIpa())
                    .build();
    }

}
