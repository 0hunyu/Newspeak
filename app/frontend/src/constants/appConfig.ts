// 앱 설정 상수
export const APP_CONFIG = {
  TITLE: import.meta.env.VITE_APP_TITLE || 'NewsPeaking',
  DESCRIPTION: import.meta.env.VITE_APP_DESCRIPTION || 'AI 기반 영어 말하기 학습 플랫폼',
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  KAKAO_JS_KEY: import.meta.env.VITE_KAKAO_JS_KEY,
  NODE_ENV: import.meta.env.VITE_NODE_ENV || 'development',
  IS_DEVELOPMENT: import.meta.env.VITE_NODE_ENV === 'development',
  IS_PRODUCTION: import.meta.env.VITE_NODE_ENV === 'production'
} as const;

// API 설정
export const API_CONFIG = {
  TIMEOUT: 10000000,
  MAX_FILE_SIZE: 150 * 1024 * 1024, // 150MB
  SUPPORTED_AUDIO_FORMATS: ['wav'] as const,
  DEFAULT_AUDIO_FORMAT: 'webm'
} as const;

// 학습 설정
export const LEARNING_CONFIG = {
  MIN_WORD_COUNT: 1,
  MAX_WORD_COUNT: 6,
  DIFFICULTY_LEVELS: ['low', 'medium', 'high'] as const,
  LEARNING_STEPS: {
    CATEGORY_SELECT: 'category',
    WORD_SELECT: 'keyword', 
    DIFFICULTY_SETTINGS: 'difficulty',
    SENTENCE_CREATION: 'sentence',
    RECORDING: 'recording',
    FEEDBACK: 'feedback',
    GRADING_RESULT: 'result'
  } as const
} as const;