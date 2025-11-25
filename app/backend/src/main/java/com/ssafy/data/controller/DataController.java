package com.ssafy.data.controller;

import com.ssafy.common.dto.response.ApiResponse;
import com.ssafy.data.dto.NewsDataDTO;
import com.ssafy.data.dto.request.KeywordsSaveRequest;
import com.ssafy.data.service.DataService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/v1/data")
@RequiredArgsConstructor
@Tag(name = "Data API", description = "뉴스 데이터 처리 API")
public class DataController {

    private final DataService dataService;

    @PostMapping("/{category}")
    @Operation(summary = "뉴스 데이터 전송", description = "카테고리별 뉴스 데이터를 Kafka로 전송합니다.")
    public ResponseEntity<ApiResponse<Void>> sendNewsData(
            @PathVariable String category,
            @RequestBody NewsDataDTO newsData) {
        
        try {
            dataService.sendNewsData(category, newsData);
            log.info("뉴스 데이터 전송 완료 - 카테고리: {}, 제목: {}", category, newsData.getTitle());
            
            return ResponseEntity.ok(ApiResponse.success("뉴스 데이터가 성공적으로 전송되었습니다."));
        } catch (Exception e) {
            log.error("뉴스 데이터 전송 실패 - 카테고리: {}", category, e);
            String errorMessage;
            
            // 구체적인 오류 메시지만 출력
            if (e.getCause() != null) {
                errorMessage = e.getCause().getMessage();
            } else {
                errorMessage = e.getMessage();
            }
            
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(errorMessage));
        }
    }

    @PostMapping("/keyword")
    public ResponseEntity<ApiResponse<Void>> saveKeyword(@RequestBody KeywordsSaveRequest request) {
        dataService.saveKeyword(request);
        ApiResponse<Void> response = ApiResponse.success("키워드 저장에 성공하였습니다.");
        return ResponseEntity.ok(response);
    }
}