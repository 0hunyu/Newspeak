package com.ssafy.keyword.web.request;

import org.springframework.web.bind.annotation.RequestParam;

public record WordbookSearchCondition(
    @RequestParam(required = false) String sortBy
) {
}
