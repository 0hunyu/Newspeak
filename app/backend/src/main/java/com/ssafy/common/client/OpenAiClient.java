//package com.ssafy.common.client;
//
//import com.fasterxml.jackson.core.JsonProcessingException;
//import com.fasterxml.jackson.databind.JsonNode;
//import com.fasterxml.jackson.databind.ObjectMapper;
//import org.springframework.http.MediaType;
//import org.springframework.stereotype.Component;
//import org.springframework.web.client.RestClient;
//
//import java.util.List;
//
//@Component
//public class OpenAiClient {
//
//    private final RestClient restClient;
//
//    public OpenAiClient(OpenAiProperties properties) {
//        this.restClient = RestClient.builder()
//                .baseUrl(properties.getBaseUrl())
//                .defaultHeader("Authorization", "Bearer " + properties.getApiKey())
//                .defaultHeader("Content-Type", MediaType.APPLICATION_JSON_VALUE)
//                .build();
//    }
//
//    public String getReferenceAnswer(String keyword, List<String> words) {
//        String userContent = String.format(
//                "keyword: %s, words: %s",
//                keyword,
//                String.join(", ", words)
//        );
//
//        String requestBody = """
//                {
//                  "model": "gpt-4.1-nano",
//                  "messages": [
//                    {
//                      "role": "system",
//                      "content": "Use all the words provided by the user to create one or more English sentences that fit the context of the given keywords. Always respond in English only. All given words must appear in the sentences. The sentences must be grammatically correct, natural, and contextually appropriate. Do not provide any translation, explanation, or answer unrelated questions; output only the sentences."
//                    },
//                    {
//                      "role": "user",
//                      "content": "%s"
//                    }
//                  ],
//                  "max_tokens": 4096,
//                  "temperature": 0.3
//                }
//                """.formatted(userContent);
//
//        String response = restClient.post()
//                .uri("/api.openai.com/v1/chat/completions")
//                .body(requestBody)
//                .retrieve()
//                .body(String.class);
//
//        ObjectMapper mapper = new ObjectMapper();
//        try {
//            JsonNode rootNode = mapper.readTree(response);
//            return rootNode.path("choices").get(0).path("message").path("content").asText();
//        } catch (JsonProcessingException e) {
//            throw new RuntimeException(e);
//        }
//    }
//}
