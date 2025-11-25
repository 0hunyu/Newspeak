package com.ssafy;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Profile;

@TestConfiguration
@Profile("test") 
public class TestConfig {
    // Bean Override 문제를 피하기 위해 모든 Bean 정의 제거
    // 대신 application-test.yml에서 설정으로 처리
}