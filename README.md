# 🗣️ Newspeak (NewsPeaking)
> **AI 기반 영어 말하기 학습 플랫폼**  
> 최신 뉴스를 쉐도잉하고, AI가 발음을 분석하여 실시간 피드백을 제공합니다.

<br/>

## 📅 프로젝트 소개
**Newspeak**는 사용자가 영어 뉴스를 통해 자연스러운 발음과 억양을 익힐 수 있도록 돕는 학습 플랫폼입니다.  
사용자가 직접 문장을 만들고 녹음하면, AI가 이를 분석하여 발음 정확도와 개선점을 즉각적으로 피드백해줍니다.

<br/>

## 🚀 주요 기능

### 1. 쉐도잉 학습 (Shadowing)
*   BBC, TED 등 실제 뉴스/강연 영상을 보며 원어민의 발음을 따라 합니다.
*   자막을 보며 학습하거나, 자막 없이 청취에 집중할 수 있습니다.

### 2. 단계별 학습 프로세스
체계적인 학습 흐름을 통해 영어 실력을 향상시킵니다.
1.  **카테고리 선택**: 경제, 사회, 문화 등 관심 있는 분야 선택
2.  **키워드 학습**: 뉴스 핵심 단어 예습
3.  **문장 생성**: 학습한 단어를 활용해 작문 연습
4.  **녹음 및 분석**: 직접 말하고 AI의 정밀 분석 받기

### 3. AI 발음 분석 및 피드백
*   **STT (Speech-to-Text)**: 사용자의 음성을 텍스트로 변환하여 정확도 측정
*   **발음 평가**: 원어민 발음과 비교하여 억양, 강세, 발음 정확도 점수화
*   **실시간 피드백**: 틀린 부분과 개선 방법을 즉시 제공

<br/>

## 🛠️ 기술 스택 (Tech Stack)

### Frontend
*   **Framework**: React, Vite
*   **Language**: TypeScript
*   **Styling**: SCSS, TailwindCSS
*   **State Management**: Zustand/Context API

### Backend
*   **Framework**: Spring Boot 3.x
*   **Language**: Java 17
*   **Database**: PostgreSQL, Redis
*   **Messaging**: Apache Kafka
*   **Security**: Spring Security, JWT, OAuth2 (Kakao)

### AI
*   **Framework**: FastAPI (Python)
*   **Models**: 
    *   OpenAI Whisper (STT)
    *   Wav2Vec2 (Pronunciation Scoring)
    *   G2P (Grapheme-to-Phoneme)

### Infrastructure
*   **CI/CD**: Jenkins, Docker, Docker Compose
*   **Server**: Nginx

<br/>

## 📱 서비스 화면 (Screenshots)

### 메인 및 회원가입
| 메인 화면 | 프로필 설정 |
| :---: | :---: |
| ![메인](image/1%20메인.png) | ![프로필](image/2%20신규%20회원%20가입%20시%20프로필%20설정%20화면.png) |

### 학습 시작 프로세스
| 카테고리 선택 | 키워드 선택 | 학습 상세 설정 |
| :---: | :---: | :---: |
| ![카테고리](image/3%20학습%20시작%20시%20카테고리%20선택.png) | ![키워드](image/4%20카테고리%20선택%20후%20키워드%20선택.png) | ![설정](image/5%20키워드%20선택%20후%20학습%20상세%20설정.png) |

### 학습 진행 및 피드백
| 문장 생성 | 녹음 진행 |
| :---: | :---: |
| ![문장생성](image/09_Sentence_Creation.png) | ![녹음](image/10_Recording_Progress.png) |

| AI 분석 중 | 상세 피드백 |
| :---: | :---: |
| ![분석](image/11_Analazing.png) | ![피드백](image/12_Instant_Feedback.png) |

<br/>

## 💾 설치 및 실행 방법 (Getting Started)

### 사전 요구사항
*   Docker & Docker Compose
*   Node.js 18+
*   Java 17+
*   Python 3.9+

### 1. 프로젝트 클론
\`\`\`bash
git clone https://github.com/your-repo/newspeak.git
cd newspeak
\`\`\`

### 2. 환경 변수 설정
각 서비스 폴더(`app/frontend`, `app/backend`, `app/AI`)에 `.env` 파일을 생성합니다.
(예시 파일 `.env.example` 참고)

### 3. Docker Compose 실행
전체 서비스를 한 번에 실행합니다.
\`\`\`bash
cd data
docker-compose up -d
\`\`\`

### 4. 서비스 접속
*   **Frontend**: http://localhost:3000
# 🗣️ Newspeak (NewsPeaking)
> **AI 기반 영어 말하기 학습 플랫폼**  
> 최신 뉴스를 쉐도잉하고, AI가 발음을 분석하여 실시간 피드백을 제공합니다.

<br/>

## 📅 프로젝트 소개
**Newspeak**는 사용자가 영어 뉴스를 통해 자연스러운 발음과 억양을 익힐 수 있도록 돕는 학습 플랫폼입니다.  
사용자가 직접 문장을 만들고 녹음하면, AI가 이를 분석하여 발음 정확도와 개선점을 즉각적으로 피드백해줍니다.

<br/>

## 🚀 주요 기능

### 1. 쉐도잉 학습 (Shadowing)
*   BBC, TED 등 실제 뉴스/강연 영상을 보며 원어민의 발음을 따라 합니다.
*   자막을 보며 학습하거나, 자막 없이 청취에 집중할 수 있습니다.

### 2. 단계별 학습 프로세스
체계적인 학습 흐름을 통해 영어 실력을 향상시킵니다.
1.  **카테고리 선택**: 경제, 사회, 문화 등 관심 있는 분야 선택
2.  **키워드 학습**: 뉴스 핵심 단어 예습
3.  **문장 생성**: 학습한 단어를 활용해 작문 연습
4.  **녹음 및 분석**: 직접 말하고 AI의 정밀 분석 받기

### 3. AI 발음 분석 및 피드백
*   **STT (Speech-to-Text)**: 사용자의 음성을 텍스트로 변환하여 정확도 측정
*   **발음 평가**: 원어민 발음과 비교하여 억양, 강세, 발음 정확도 점수화
*   **실시간 피드백**: 틀린 부분과 개선 방법을 즉시 제공

<br/>

## 🛠️ 기술 스택 (Tech Stack)

### Frontend
*   **Framework**: React, Vite
*   **Language**: TypeScript
*   **Styling**: SCSS, TailwindCSS
*   **State Management**: Zustand/Context API

### Backend
*   **Framework**: Spring Boot 3.x
*   **Language**: Java 17
*   **Database**: PostgreSQL, Redis
*   **Messaging**: Apache Kafka
*   **Security**: Spring Security, JWT, OAuth2 (Kakao)

### AI
*   **Framework**: FastAPI (Python)
*   **Models**: 
    *   OpenAI Whisper (STT)
    *   Wav2Vec2 (Pronunciation Scoring)
    *   G2P (Grapheme-to-Phoneme)

### Infrastructure
*   **CI/CD**: Jenkins, Docker, Docker Compose
*   **Server**: Nginx

<br/>

## 📱 서비스 화면 (Screenshots)

### 메인 및 회원가입
| 메인 화면 | 프로필 설정 |
| :---: | :---: |
| ![메인](image/1%20메인.png) | ![프로필](image/2%20신규%20회원%20가입%20시%20프로필%20설정%20화면.png) |

### 학습 시작 프로세스
| 카테고리 선택 | 키워드 선택 | 학습 상세 설정 |
| :---: | :---: | :---: |
| ![카테고리](image/3%20학습%20시작%20시%20카테고리%20선택.png) | ![키워드](image/4%20카테고리%20선택%20후%20키워드%20선택.png) | ![설정](image/5%20키워드%20선택%20후%20학습%20상세%20설정.png) |

### 학습 진행 및 피드백
| 문장 생성 | 녹음 진행 |
| :---: | :---: |
| ![문장생성](image/09_Sentence_Creation.png) | ![녹음](image/10_Recording_Progress.png) |

| AI 분석 중 | 상세 피드백 |
| :---: | :---: |
| ![분석](image/11_Analazing.png) | ![피드백](image/12_Instant_Feedback.png) |

<br/>

## 💾 설치 및 실행 방법 (Getting Started)

### 사전 요구사항
*   Docker & Docker Compose
*   Node.js 18+
*   Java 17+
*   Python 3.9+

### 1. 프로젝트 클론
```bash
git clone https://github.com/your-repo/newspeak.git
cd newspeak
```

### 2. 환경 변수 설정
각 서비스 폴더(`app/frontend`, `app/backend`, `app/AI`)에 `.env` 파일을 생성합니다.
(예시 파일 `.env.example` 참고)

### 3. Docker Compose 실행
전체 서비스를 한 번에 실행합니다.
```bash
cd data
docker-compose up -d
```

### 4. 서비스 접속
*   **Frontend**: http://localhost:3000
*   **Backend API**: http://localhost:8080
*   **AI Server**: http://localhost:8000

<br/>

## 📂 프로젝트 구조
```
Newspeak
├── app
│   ├── AI          # AI Service (FastAPI, Whisper)
│   ├── backend     # Backend Server (Spring Boot)
│   └── frontend    # Frontend Client (React, Vite)
├── data
│   ├── app         # Spark & Data Processing Scripts
│   ├── docker-compose.yml # Infrastructure Configuration
│   └── kafkaTest.py # Kafka Testing Utility
├── image           # Project Screenshots & Assets
└── README.md
```
