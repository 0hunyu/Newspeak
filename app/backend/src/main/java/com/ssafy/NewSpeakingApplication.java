package com.ssafy;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * NewSpeaking 애플리케이션의 메인 클래스
 * 
 * @SpringBootApplication 어노테이션은 다음 어노테이션들을 포함합니다:
 * - @Configuration: 설정 클래스임을 명시
 * - @EnableAutoConfiguration: Spring Boot의 자동 설정 활성화
 * - @ComponentScan: 현재 패키지부터 하위 패키지까지 컴포넌트 스캔
 * 
 * 이 클래스가 위치한 com.ssafy 패키지부터 시작해서 모든 하위 패키지의
 * @Component, @Service, @Repository, @Controller 등이 스캔됩니다.
 */
@EnableJpaAuditing
@SpringBootApplication
public class NewSpeakingApplication {
    
    /**
     * 애플리케이션의 진입점
     * 
     * @param args 커맨드 라인 인수
     */
    public static void main(String[] args) {
        SpringApplication.run(NewSpeakingApplication.class, args);
    }
}