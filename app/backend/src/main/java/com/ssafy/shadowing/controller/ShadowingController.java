package com.ssafy.shadowing.controller;

import com.ssafy.common.dto.response.ApiResponse;
import com.ssafy.shadowing.dto.TranscriptEntry;
import com.ssafy.shadowing.dto.request.NewsUpsertRequest;
import com.ssafy.shadowing.dto.response.NewsListResponse;
import com.ssafy.shadowing.dto.response.SubmitResponse;
import com.ssafy.shadowing.service.ShadowingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/shadowing")
@RequiredArgsConstructor
public class ShadowingController {

    private final ShadowingService shadowingService;

    @GetMapping("/scripts")
    public ResponseEntity<ApiResponse<List<TranscriptEntry>>> getShadowingScripts(@RequestParam String videoId) {
        List<TranscriptEntry> transcriptResponse = shadowingService.fetchTranscriptTyped(videoId);
        ApiResponse<List<TranscriptEntry>> response = ApiResponse.success("자막 조회에 성공하였습니다.", transcriptResponse);

        return ResponseEntity.ok(response);
    }

    @PostMapping(
            value = "/submit",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ApiResponse<SubmitResponse>> submit(
            @RequestPart("speechAnswer") MultipartFile speechAnswer,
            @RequestPart("script") String script
    ) throws InterruptedException {

        SubmitResponse evaluationResponse = shadowingService.submit(script, speechAnswer);
        ApiResponse<SubmitResponse> response = ApiResponse.success("채점이 완료되었습니다.", evaluationResponse);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/news")
    public ResponseEntity<ApiResponse<Void>> newsUpsert(@RequestBody List<NewsUpsertRequest> request) {
        shadowingService.newsUpsert(request);
        ApiResponse<Void> response = ApiResponse.success("뉴스 저장이 완료되었습니다.");

        return ResponseEntity.ok(response);
    }

    @GetMapping("/news")
    public ResponseEntity<ApiResponse<NewsListResponse>> findByCategory() {
        NewsListResponse newsListResponse = shadowingService.findAllByCategory();
        ApiResponse<NewsListResponse> response = ApiResponse.success("뉴스 카테고리별 내용 조회에 성공하였습니다.", newsListResponse);

        return ResponseEntity.ok(response);
    }

}
