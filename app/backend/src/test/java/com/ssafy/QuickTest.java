package com.ssafy;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("빠른 테스트 (Spring 없이)")
public class QuickTest {

    @Test
    @DisplayName("1. 기본 계산 테스트")
    void basicCalculationTest() {
        System.out.println("=== 기본 계산 테스트 (Spring 없이) ===");
        int result = 5 + 3;
        System.out.println("5 + 3 = " + result);
        assertThat(result).isEqualTo(8);
        System.out.println("✅ 기본 계산 테스트 통과!");
    }

    @Test
    @DisplayName("2. 문자열 테스트")
    void stringTest() {
        System.out.println("=== 문자열 테스트 ===");
        String message = "Hello, World!";
        System.out.println("메시지: " + message);
        assertThat(message).contains("World");
        System.out.println("✅ 문자열 테스트 통과!");
    }

    @Test
    @DisplayName("3. 배열 테스트")
    void arrayTest() {
        System.out.println("=== 배열 테스트 ===");
        int[] numbers = {1, 2, 3, 4, 5};
        System.out.println("배열 길이: " + numbers.length);
        assertThat(numbers).hasSize(5);
        assertThat(numbers[0]).isEqualTo(1);
        assertThat(numbers[4]).isEqualTo(5);
        System.out.println("✅ 배열 테스트 통과!");
    }

    @Test
    @DisplayName("4. 테스트 환경 확인")
    void testEnvironmentCheck() {
        System.out.println("=== 테스트 환경 확인 ===");
        System.out.println("Java 버전: " + System.getProperty("java.version"));
        System.out.println("OS: " + System.getProperty("os.name"));
        System.out.println("사용자: " + System.getProperty("user.name"));
        System.out.println("현재 디렉토리: " + System.getProperty("user.dir"));
        
        assertThat(System.getProperty("java.version")).isNotNull();
        System.out.println("✅ 테스트 환경 확인 완료!");
    }
}