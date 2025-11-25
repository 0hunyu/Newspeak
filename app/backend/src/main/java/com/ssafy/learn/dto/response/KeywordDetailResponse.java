package com.ssafy.learn.dto.response;

import com.ssafy.keyword.domain.Keyword;
import lombok.Builder;

@Builder
public record KeywordDetailResponse(
        String word,
        String korean,
        String ipa,
        Boolean isFavorite
) {

    public static KeywordDetailResponse from(Keyword keyword, boolean isFavorite) {
        return KeywordDetailResponse.builder()
                    .word(keyword.getPrettyTxt())
                    .korean(keyword.getTxtKo())
                    .ipa(keyword.getIpa())
                    .isFavorite(isFavorite)
                    .build();
    }

}
