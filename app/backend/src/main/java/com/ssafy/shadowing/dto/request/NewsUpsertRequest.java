package com.ssafy.shadowing.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class NewsUpsertRequest {
    private String category;
    private String title;
    @JsonProperty("published_date")
    private String publishedDate;
    private String link;
    private String source;
    private String body;
    @JsonProperty("image_url")
    private String imageUrl;
}
