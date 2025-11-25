package com.ssafy.learn.dto.request;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Getter
@Setter
@Builder
public class AnswerSubmitRequest {
    private String newsCategory;
    private String level;
    private String keyword;
    private List<String> words;
    private MultipartFile speechAnswer;
}
