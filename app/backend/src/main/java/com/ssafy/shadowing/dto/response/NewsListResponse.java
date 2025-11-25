package com.ssafy.shadowing.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class NewsListResponse {
    private List<CategoryArticles> categories;

    @Getter
    @Builder
    public static class CategoryArticles {
        private String category;
        private List<Article> articles;
    }

    @Builder
    @Getter
    public static class Article {
        private String title;
        private String publishedDate;
        private String link;
        private String body;
        private String imageUrl;

    }
}
