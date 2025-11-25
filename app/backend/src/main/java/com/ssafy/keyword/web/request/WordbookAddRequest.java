package com.ssafy.keyword.web.request;

import jakarta.validation.constraints.NotNull;

import java.util.List;

public record WordbookAddRequest(
        @NotNull List<String> words
) {
}
