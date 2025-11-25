package com.ssafy.data.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class NewsDataDTO {
    private String title;
    private String content;
    private String url;
    private String author;
    private String publishedAt;
    private String category;
}