package com.ssafy.keyword.web.request;

import jakarta.validation.constraints.NotNull;

import java.util.List;

public record WordbookRemoveRequest(
        @NotNull List<String> words
) {
}
