package com.ssafy.ipaScore.service;

import com.ssafy.ipaScore.repository.IpaScoreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class IpaScoreService {

    private final IpaScoreRepository ipaScoreRepository;
}
