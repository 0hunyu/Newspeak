// API 엔드포인트 상수
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me'
  },
  PLAY: {
    CATEGORIES: '/play/categories',
    KEYWORDS: '/play/keywords'
  },
  LEARN: {
    KEYWORDS: '/learn/keywords',
    SUBMIT_ANSWER: '/learn/submit-answer'
  },
  USER: {
    PROFILE: '/user/profile',
    HISTORY: '/user/history',
    DASHBOARD: '/user/dashboard'
  }
} as const;

// API 버전
export const API_VERSION = 'v1';

// API 헤더 상수
export const API_HEADERS = {
  CONTENT_TYPE: {
    JSON: 'application/json',
    FORM_DATA: 'multipart/form-data',
    URL_ENCODED: 'application/x-www-form-urlencoded'
  },
  ACCEPT: {
    JSON: 'application/json',
    ALL: '*/*'
  }
} as const;