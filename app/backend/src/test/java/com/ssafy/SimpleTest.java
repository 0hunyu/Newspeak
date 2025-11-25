package com.ssafy;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@DisplayName("간단한 테스트")
public class SimpleTest {

    @Test
    @DisplayName("1. 기본 테스트 - 애플리케이션 컨텍스트 로드")
    void contextLoads() {
        System.out.println("=== 애플리케이션 컨텍스트 로드 테스트 ===");
        System.out.println("Spring Boot 애플리케이션이 정상적으로 시작되었습니다!");
        assertThat(true).isTrue();
    }

    @Test  
    @DisplayName("2. 간단한 계산 테스트")
    void simpleCalculationTest() {
        System.out.println("=== 간단한 계산 테스트 ===");
        int result = 2 + 2;
        System.out.println("2 + 2 = " + result);
        assertThat(result).isEqualTo(4);
    }
}