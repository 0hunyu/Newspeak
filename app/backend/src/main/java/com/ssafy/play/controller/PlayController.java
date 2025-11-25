package com.ssafy.play.controller;

import com.ssafy.common.dto.response.ApiResponse;
import com.ssafy.play.dto.response.KeywordResponse;
import com.ssafy.play.dto.response.CategoryListResponseDto;
import com.ssafy.play.dto.response.WeightedKeywordResponse;
import com.ssafy.play.service.PlayService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * 플레이 관련 REST API를 제공하는 컨트롤러
 * 
 * 이 컨트롤러는 게임/플레이 관련 정보 조회 API를 제공합니다.
 * 
 * 제공되는 API 엔드포인트:
 * 1. GET /api/v1/play/keyword - 카테고리별 키워드 조회
 * 2. GET /api/v1/play/category - 뉴스 카테고리 목록 조회
 * 
 * 인증 방식:
 * - HttpOnly 쿠키에 저장된 JWT 토큰 필요
 * - JwtAuthenticationFilter에서 쿠키에서 토큰을 추출하고 검증하여 사용자 이메일을 추출합니다
 * - @AuthenticationPrincipal 어노테이션으로 현재 사용자 이메일을 주입받습니다
 * 
 * 에러 처리:
 * - 모든 예외는 GlobalExceptionHandler에서 일관성 있게 처리됩니다
 * - 클라이언트에게는 JSON 형태의 에러 응답이 반환됩니다
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/play")
@RequiredArgsConstructor
public class PlayController {

    private final PlayService playService;

    @GetMapping("/keyword")
    public ResponseEntity<ApiResponse<WeightedKeywordResponse>> findKeywordsByCategory(@RequestParam String newsCategory) {
        WeightedKeywordResponse response = WeightedKeywordResponse.builder()
                .keywords(playService.getKeywords(newsCategory))
                .build();
        return ResponseEntity.ok(ApiResponse.success("키워드 조회에 성공하였습니다.", response));
    }

    @GetMapping("/category")
    public ResponseEntity<ApiResponse<CategoryListResponseDto>> getCategories(@AuthenticationPrincipal String userEmail) {
        log.info("카테고리 목록 조회 요청 - 사용자: {}", userEmail);
        
        CategoryListResponseDto categoryList = playService.getAllCategories();
        ApiResponse<CategoryListResponseDto> response = ApiResponse.success("카테고리 목록 조회에 성공하였습니다.", categoryList);

        return ResponseEntity.ok(response);
    }
}
