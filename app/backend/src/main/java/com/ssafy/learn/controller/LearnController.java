package com.ssafy.learn.controller;

import com.ssafy.common.dto.response.ApiResponse;
import com.ssafy.keyword.domain.Keyword;
import com.ssafy.keyword.service.KeywordSearchService;
import com.ssafy.learn.dto.request.AnswerSubmitRequest;
import com.ssafy.learn.dto.request.KeywordRequest;
import com.ssafy.learn.dto.response.AnswerSubmitResponse;
import com.ssafy.learn.dto.response.KeywordListResponse;
import com.ssafy.learn.service.LearnService;
import com.ssafy.user.entity.User;
import com.ssafy.user.service.UserService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/learn")
@RequiredArgsConstructor
public class LearnController {

    private final UserService userService;
    private final LearnService learnService;
    private final KeywordSearchService keywordSearchService;

    @PostMapping(
            value = "/answer-submit",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ApiResponse<AnswerSubmitResponse>> answerSubmit(
            @AuthenticationPrincipal String email,
            @ModelAttribute AnswerSubmitRequest request) {
        User user = userService.getUserByEmail(email);

        AnswerSubmitResponse answerSubmitResponse = learnService.answerSubmit(request, user);
        ApiResponse<AnswerSubmitResponse> response = ApiResponse.success("답변 제출에 성공하였습니다.", answerSubmitResponse);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/keyword")
    public ResponseEntity<ApiResponse<KeywordListResponse>> searchKeyword(@Validated @ModelAttribute KeywordRequest request, @AuthenticationPrincipal String email) {
        User user = userService.getUserByEmail(email);

        List<Keyword> keywords = keywordSearchService.sampleFromTopKSimilar(request.subCategory(), request.toDifficulty(), request.count());
        KeywordListResponse response = keywordSearchService.getKeywordListResponse(keywords, user.getId());

        return ResponseEntity.ok(ApiResponse.success("단어뭉치 조회에 성공했습니다.", response));
    }

}
