package com.ssafy.keyword.web.controller;

import com.ssafy.common.dto.response.ApiResponse;
import com.ssafy.common.util.TextNormalizer;
import com.ssafy.keyword.service.WordbookRemoveService;
import com.ssafy.keyword.service.WordbookSaveService;
import com.ssafy.keyword.service.WordbookSearchService;
import com.ssafy.keyword.web.request.WordbookAddRequest;
import com.ssafy.keyword.web.request.WordbookRemoveRequest;
import com.ssafy.keyword.web.request.WordbookSearchCondition;
import com.ssafy.learn.dto.response.KeywordSimpleResponse;
import com.ssafy.user.entity.User;
import com.ssafy.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/wordbook")
@RequiredArgsConstructor
public class WordbookController {

    private final UserService userService;
    private final WordbookSaveService wordbookSaveService;
    private final WordbookSearchService wordbookSearchService;
    private final WordbookRemoveService wordbookRemoveService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<KeywordSimpleResponse>>> searchMyWordbook(@AuthenticationPrincipal String email, @ModelAttribute WordbookSearchCondition searchCondition, @PageableDefault Pageable pageable) {
        User loginedUser = userService.getUserByEmail(email);

        Page<KeywordSimpleResponse> response = wordbookSearchService.searchWords(loginedUser.getId(), searchCondition, pageable).map(KeywordSimpleResponse::from);
        return ResponseEntity.ok(ApiResponse.success("단어장 조회에 성공하였습니다.", response));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Void>> addWordInMyWordbook(@AuthenticationPrincipal String email, @Validated @RequestBody WordbookAddRequest request) {
        User loginedUser = userService.getUserByEmail(email);

        int addedRows = wordbookSaveService.saveFromTexts(loginedUser.getId(), TextNormalizer.whitespaceToUnderscore(request.words()));
        return ResponseEntity.ok(ApiResponse.success("단어장에 %s개의 단어를 추가하였습니다.".formatted(addedRows)));
    }

    @PostMapping("/delete")
    public ResponseEntity<ApiResponse<Void>> addWordInMyWordbook(@AuthenticationPrincipal String email, @RequestBody WordbookRemoveRequest request) {
        User loginedUser = userService.getUserByEmail(email);

        List<String> normalizedTexts = TextNormalizer.whitespaceToUnderscore(request.words());
        int removedRows = wordbookRemoveService.remove(loginedUser.getId(), normalizedTexts);
        return ResponseEntity.ok(ApiResponse.success("단어장에 %s개의 단어를 삭제하였습니다.".formatted(removedRows)));
    }
}