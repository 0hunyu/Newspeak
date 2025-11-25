package com.ssafy.learn.controller;

import com.ssafy.common.dto.response.ApiResponse;
import com.ssafy.learn.dto.response.StatisticsResponse;
import com.ssafy.learn.service.LearningHistoryService;
import com.ssafy.user.entity.User;
import com.ssafy.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/learning-history")
@RequiredArgsConstructor
public class LearningHistoryController {

    private final LearningHistoryService learningHistoryService;
    private final UserService userService;

    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<StatisticsResponse>> getStatistics(@AuthenticationPrincipal String email) {
        User user = userService.getUserByEmail(email);

        StatisticsResponse statistics = learningHistoryService.getStatistics(user);
        ApiResponse<StatisticsResponse> response = ApiResponse.success("통계 조회가 완료되었습니다.", statistics);
        return ResponseEntity.ok(response);
    }
}
