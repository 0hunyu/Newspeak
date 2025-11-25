package com.ssafy.shadowing.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.ssafy.shadowing.dto.TranscriptEntry;
import com.ssafy.shadowing.dto.request.NewsUpsertRequest;
import com.ssafy.shadowing.dto.response.*;
import com.ssafy.shadowing.repository.ShadowingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ShadowingService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    private final ShadowingRepository shadowingRepository;

    private record TranscriptData(List<TranscriptEntry> snippets) {}
    private record FullResponse(String video_id, TranscriptData transcript) {}

    @Value("http://ai-judge-api:8000")
//    @Value("http://127.0.0.1:8000")
    private String fastApiBaseUrl;

    public List<TranscriptEntry> fetchTranscriptTyped(String videoId) {
        try {
            FullResponse response = restTemplate.getForObject(
                    fastApiBaseUrl + "/transcript?video_id={videoId}",
                    FullResponse.class,
                    videoId
            );

            if (response == null || response.transcript() == null || response.transcript().snippets() == null) {
                return List.of();
            }
            return response.transcript().snippets();
        } catch (Exception e){
            e.printStackTrace();
            throw new RuntimeException("FAST API요청 실패"+e.getMessage());
        }
    }

    public SubmitResponse submit(String script, MultipartFile speechAnswer) {
        try {
            String url = fastApiBaseUrl + "/shadowing";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("script", script);
            body.add("speechAnswer", new MultipartFileResource(speechAnswer));

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, requestEntity, String.class);
            System.out.println(response.getBody());

            ObjectMapper mapper = objectMapper.copy();
            mapper.setPropertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE);

            EvaluateResponse jsonData = mapper.readValue(response.getBody(), EvaluateResponse.class);

            return SubmitResponse.builder()
                    .jsonData(jsonData)
                    .build();
        } catch (IOException e) {
            e.printStackTrace();
            throw new RuntimeException("FAST API요청 실패 "+ e.getMessage());
        }
    }

    public void newsUpsert(List<NewsUpsertRequest> request) {
        if (request == null || request.isEmpty()) return;

        Map<String, List<NewsUpsertRequest>> byCategory = request.stream()
                .filter(n -> n.getCategory() != null && !n.getCategory().isBlank())
                .collect(Collectors.groupingBy(n -> n.getCategory().trim()));

        for (Map.Entry<String, List<NewsUpsertRequest>> e : byCategory.entrySet()) {
            String category = e.getKey();
            List<NewsUpsertRequest> items = e.getValue();

            Map<String, String> fieldToJson = new HashMap<>();
            int i = 0;
            for (NewsUpsertRequest it : items) {
                String field = String.valueOf(i++);

                Map<String, Object> saveMap = new LinkedHashMap<>();
                saveMap.put("category", it.getCategory());
                saveMap.put("title", it.getTitle());
                saveMap.put("publishedDate", it.getPublishedDate());
                saveMap.put("link", it.getLink());
                saveMap.put("body", it.getBody());
                saveMap.put("imageUrl", it.getImageUrl());

                fieldToJson.put(field, shadowingRepository.toJson(saveMap));
            }
            shadowingRepository.replaceCategory(category, fieldToJson);
        }
    }

    public NewsListResponse findAllByCategory() {
        Set<String> categories = shadowingRepository.findAllCategories();
        List<NewsListResponse.CategoryArticles> blocks = new ArrayList<>();

        for (String cat : categories) {
            List<String> jsons = shadowingRepository.findAllArticleJsonByCategory(cat);
            List<NewsListResponse.Article> articles = new ArrayList<>(jsons.size());

            for (String json : jsons) {
                try {
                    Map<String, Object> m = objectMapper.readValue(json, new TypeReference<>() {});
                    articles.add(NewsListResponse.Article.builder()
                            .title(Objects.toString(m.get("title"), null))
                            .publishedDate(Objects.toString(m.get("publishedDate"), null))
                            .link(Objects.toString(m.get("link"), null))
                            .imageUrl(Objects.toString(m.get("imageUrl"), null))
                            .body(Objects.toString(m.get("body"), null))
                            .build());
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }

            blocks.add(NewsListResponse.CategoryArticles.builder()
                    .category(cat.toUpperCase(Locale.ROOT))
                    .articles(articles)
                    .build());
        }

        return NewsListResponse.builder().categories(blocks).build();
    }

    private static class MultipartFileResource extends InputStreamResource {
        private final String fileName;
        private final long size;

        public MultipartFileResource(MultipartFile multipartFile) throws IOException {
            super(multipartFile.getInputStream());
            this.fileName = multipartFile.getOriginalFilename();
            this.size = multipartFile.getSize();
        }

        @Override
        public String getFilename() {
            return this.fileName;
        }

        @Override
        public long contentLength() {
            return this.size;
        }

    }
}
