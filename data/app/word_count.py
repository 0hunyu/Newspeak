#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
뉴스 기사 키워드 분석 스크립트
주피터 노트북에서 Python 파일로 변환
"""

import subprocess
import sys
import os
from importlib import import_module

def install_package(package_name, import_name=None):
    """필요한 패키지를 자동으로 설치"""
    if import_name is None:
        import_name = package_name
    
    try:
        import_module(import_name)
        print(f"✓ {package_name} 이미 설치됨")
        return True
    except ImportError:
        print(f"⚠ {package_name} 설치 중...")
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", package_name])
            print(f"✓ {package_name} 설치 완료")
            return True
        except subprocess.CalledProcessError:
            print(f"✗ {package_name} 설치 실패")
            return False

# 필수 패키지 자동 설치
required_packages = [
    ("nltk", "nltk"),
    ("gensim", "gensim"),
    ("redis", "redis"),  # Redis 클라이언트 추가
]

print("=== 필수 패키지 확인 및 설치 ===")
failed_packages = []
for package, import_name in required_packages:
    if not install_package(package, import_name):
        failed_packages.append(package)

if failed_packages:
    print(f"\n✗ 다음 패키지 설치에 실패했습니다: {', '.join(failed_packages)}")
    print("수동으로 설치해주세요:")
    for pkg in failed_packages:
        print(f"  pip install {pkg}")
    sys.exit(1)

print("✓ 모든 필수 패키지 설치 완료\n")

# GPU 서버 설정 (로컬에서는 GPU가 없을 수 있음)
os.environ["CUDA_DEVICE_ORDER"] = "PCI_BUS_ID"
os.environ["CUDA_VISIBLE_DEVICES"] = "4"

import glob
import json
import re
from collections import Counter
from datetime import datetime

# 이제 안전하게 import 가능
import nltk
from nltk.corpus import wordnet, stopwords
from nltk.tokenize import sent_tokenize, word_tokenize
from gensim.models.phrases import Phrases, Phraser

# NLTK 데이터 다운로드 함수
def download_nltk_data():
    """NLTK 필수 데이터 다운로드"""
    nltk_data = [
        'punkt',
        'punkt_tab',  # 최신 NLTK 버전용
        'stopwords',
        'wordnet',
        'omw-1.4'
    ]
    
    print("=== NLTK 데이터 확인 및 다운로드 ===")
    for data_name in nltk_data:
        try:
            print(f"⚠ {data_name} 다운로드 중...")
            nltk.download(data_name, quiet=True)
            print(f"✓ {data_name} 다운로드 완료")
        except Exception as e:
            print(f"✗ {data_name} 다운로드 실패: {e}")
            # 실패해도 계속 진행

download_nltk_data()
print("✓ NLTK 데이터 준비 완료\n")

# 불용어 설정
def setup_stopwords():
    """불용어 설정 및 확인"""
    try:
        stop_words = set(stopwords.words('english'))
        print("✓ 영어 불용어 로드 완료")
        return stop_words
    except LookupError:
        print("✗ NLTK stopwords 데이터 없음. 다운로드 시도...")
        try:
            nltk.download('stopwords')
            return set(stopwords.words('english'))
        except Exception as e:
            print(f"✗ 불용어 다운로드 실패: {e}")
            print("기본 불용어 세트를 사용합니다.")
            return set()

STOP = setup_stopwords()
STOP.update({
    "'s", "''", "``", "n't", "'re", "'ve", "'m", "'ll",
    "bbc", "guardian", "guadian", "nypost", "reuters", "ap",
    "mr", "mrs", "said", "says", "say", "would", "could", "should",
    "pm", "am", "gmt", "bst", "est", "edt", "ist",
})

REMOVE_TOKENS_WITH_DIGITS = True

# WordNet 존재 여부 캐시
wordnet_cache = {}

def clean_tokens(tokens):
    """토큰 정제 함수"""
    toks = [t.lower() for t in tokens]
    # 알파벳/-만 유지
    toks = [re.sub(r"[^a-z-]", "", t) for t in toks]
    
    if REMOVE_TOKENS_WITH_DIGITS:
        toks = [t for t in toks if t and not re.search(r"\d", t)]
    else:
        toks = [t for t in toks if t]
    
    # 불용어 + 한 글자 제거
    toks = [t for t in toks if t not in STOP and len(t) > 1 and t not in {"'", "''", "``"}]
    
    # WordNet 체크
    filtered = []
    for t in toks:
        if "_" in t or "-" in t:  # 복합 단어인 경우만 WordNet 체크
            if in_wordnet(t):
                filtered.append(t)
        else:
            filtered.append(t)
    
    return filtered

def article_to_sent_tokens(title: str):
    """기사 제목을 문장 토큰으로 변환"""
    text = f"{title or ''}"
    out = []
    
    for s in sent_tokenize(text):
        toks = clean_tokens(word_tokenize(s))
        if len(toks) >= 3:
            out.append(toks)
    
    return out

def in_wordnet(token: str) -> bool:
    """WordNet에 단어가 존재하는지 확인 (캐시 사용)"""
    if token in wordnet_cache:
        return wordnet_cache[token]
        
    exists = bool(wordnet.synsets(token))
    wordnet_cache[token] = exists
    return exists

def drop_unknown_compounds(sentence_tokens):
    """WordNet에 없는 복합어('_' 포함) 제거"""
    out = []
    for t in sentence_tokens:
        if "_" in t:
            if in_wordnet(t):
                out.append(t)     # WordNet에 있으면 유지
            else:
                # WordNet에 없으면 버림
                continue
        else:
            out.append(t)         # 단일 단어는 그대로 유지
    return out
    


import sys
import json
import requests   

# 실행 시 인자로 카테고리를 받음
if len(sys.argv) < 2:
    print("사용법: python hot_keyword.py <category>")
    sys.exit(1)
    
category = sys.argv[1]
api_endpoint = "http://api-server.example.com/hot_keywords"

def send_hot_keywords(category: str, top_n: list):
    """
    상위 키워드를 API 서버에 전송
    category: 뉴스 카테고리
    top_n: [(keyword, count), ...]
    """
    payload = {
        "category": category,
        "keywords": [{"keyword": k, "count": c} for k, c in top_n]
    }

    try:
        response = requests.post(
            api_endpoint,
            headers={"Content-Type": "application/json"},
            data=json.dumps(payload)
        )
        if response.status_code == 200:
            print(f"✅ {category} 키워드 전송 성공")
        else:
            print(f"⚠ {category} 키워드 전송 실패: {response.status_code}, {response.text}")
    except Exception as e:
        print(f"✗ {category} 키워드 전송 오류: {e}")

def main():
    """메인 실행 함수"""
    print(f"=== {category} 키워드 분석 시작 ===")

    # 파일 패턴 설정 (카테고리별)
    patterns = [
        f"data/news_files/{category}/*.json"
    ]
    
    file_list = []
    for p in patterns:
        found_files = sorted(glob.glob(p))
        file_list.extend(found_files)
        if not found_files:
            print(f"경고: 패턴 '{p}'에 해당하는 파일을 찾을 수 없습니다.")
    
    print("발견된 파일:", len(file_list))
    for fp in file_list[:5]:
        print(" -", fp)
    
    if not file_list:
        print("ERROR: 분석할 파일이 없습니다. 파일 경로를 확인해주세요.")
        print("현재 작업 디렉토리:", os.getcwd())
        return
    
    # 기사 로드 및 문장 토큰화
    sentences = []
    total_articles = 0
    
    for path in file_list:
        path = path.replace("\\", "/")  # 윈도우 경로 처리
        try:
            with open(path, "r", encoding="utf-8") as f:
                article = json.load(f)  # 단일 뉴스 객체로 로드

            title = article.get("title", "")
            if not title:
                continue

            sentences.extend(article_to_sent_tokens(title))
            total_articles += 1
            # 파일 삭제
            os.remove(path)

        except FileNotFoundError:
            print(f"[경고] 파일을 찾을 수 없음: {path}")
        except json.JSONDecodeError:
            print(f"[경고] JSON 파싱 오류: {path}")
        except Exception as e:
            print(f"[경고] {path} 읽기 오류: {e}")
    
    print(f"#files={len(file_list)}, #articles≈{total_articles}, #sentences={len(sentences)}")
    
    if not sentences:
        print("ERROR: 분석할 문장이 없습니다.")
        return
    
    print("샘플 문장 토큰 2개:", sentences[:2])
    
    # 바이그램 학습 및 적용
    print("바이그램 모델 학습 중...")
    bigram = Phrases(sentences, min_count=3, threshold=10, delimiter="_")
    bigram_phraser = Phraser(bigram)
    
    # 바이그램 적용
    sentences_ph = [bigram_phraser[s] for s in sentences]
    
    # WordNet에 없는 복합어 제거
    print("미등록 복합어 제거 중...")
    sentences = [drop_unknown_compounds(s) for s in sentences_ph]
    print("샘플(바이그램 적용 후 & 미등록 복합어 제거):", sentences[:2])
    
    # 결과 확인 - 핫 키워드 조회
    print("\n=== 상위 키워드 분석 결과 ===")
    word_counts = Counter(t for s in sentences for t in s)
    top_n = word_counts.most_common(50)  # 상위 50개
    
    if not top_n:
        print("ERROR: 분석할 키워드가 없습니다.")
        return
    
    print(f"{'키워드':20s} {'빈도':>8s}")
    print("-" * 30)
    for w, c in top_n:
        print(f"{w:20s} {c:>8d}")
    
    send_hot_keywords(category, top_n)

if __name__ == "__main__":
    main()