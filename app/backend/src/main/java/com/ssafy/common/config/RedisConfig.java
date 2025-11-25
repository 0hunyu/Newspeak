package com.ssafy.common.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

/**
 * Redis 설정을 담당하는 Configuration 클래스
 * 
 * 이 클래스는 Redis와의 연결 및 데이터 직렬화 방식을 설정합니다.
 * RefreshTokenRepository에서 사용하는 RedisTemplate Bean을 제공합니다.
 * 
 * 주요 설정:
 * - Key 직렬화: StringRedisSerializer (문자열로 저장)
 * - Value 직렬화: GenericJackson2JsonRedisSerializer (JSON 형태로 저장)
 * - Hash Key/Value 직렬화도 동일하게 설정
 * 
 * Redis 저장 형태:
 * - Key: "refresh_token:user@example.com" (String)
 * - Value: JWT 토큰 문자열 (String, JSON 직렬화됨)
 */
@Configuration
public class RedisConfig {
    
    /**
     * RedisTemplate Bean을 생성합니다.
     * 
     * RedisTemplate은 Redis 서버와의 데이터 교환을 담당하는 핵심 컴포넌트입니다.
     * 키-값 쌍의 직렬화/역직렬화 방식을 설정하여 데이터가 올바르게 저장되도록 합니다.
     * 
     * @param connectionFactory Redis 연결 팩토리 (Spring Boot가 자동으로 생성)
     * @return 설정이 완료된 RedisTemplate<String, Object> 인스턴스
     */
    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory connectionFactory) {
        RedisTemplate<String, Object> redisTemplate = new RedisTemplate<>();
        
        // Redis 연결 설정
        redisTemplate.setConnectionFactory(connectionFactory);
        
        // Key 직렬화 설정 (String으로 저장)
        // 예: "refresh_token:user@example.com"
        redisTemplate.setKeySerializer(new StringRedisSerializer());
        
        // Value 직렬화 설정 (JSON으로 저장)
        // JWT 토큰 문자열이 JSON 형태로 직렬화되어 저장됩니다
        redisTemplate.setValueSerializer(new GenericJackson2JsonRedisSerializer());
        
        // Hash Key 직렬화 설정 (Hash 자료구조 사용 시)
        redisTemplate.setHashKeySerializer(new StringRedisSerializer());
        
        // Hash Value 직렬화 설정 (Hash 자료구조 사용 시)
        redisTemplate.setHashValueSerializer(new GenericJackson2JsonRedisSerializer());
        
        // 설정 후 초기화
        redisTemplate.afterPropertiesSet();
        
        return redisTemplate;
    }
}