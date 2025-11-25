// 통합 API 엔드포인트 설정
const API_VERSION = '/api/v1';

export const ENDPOINTS = {
  AUTH: {
    LOGIN: `${API_VERSION}/auth/login`,
    LOGOUT: `${API_VERSION}/auth/sessions`,
    REFRESH: `${API_VERSION}/auth/refresh`,
    ME: `${API_VERSION}/auth/me`
  },
  PLAY: {
    CATEGORIES: `${API_VERSION}/play/category`,
    KEYWORDS: `${API_VERSION}/play/keyword`
  },
  LEARN: {
    KEYWORDS: `${API_VERSION}/learn/keyword`,
    SUBMIT_ANSWER: `${API_VERSION}/learn/answer-submit`
  },
  USER: {
    PROFILE: `${API_VERSION}/user/profile`,
    HISTORY: `${API_VERSION}/user/history`,
    STATISTICS: `${API_VERSION}/user/statistics`
  },
  SHADOWING: {
    SUBTITLES: `${API_VERSION}/shadowing/scripts`,
    SUBMIT_ANSWER: `${API_VERSION}/shadowing/submit`,
    NEWS: `${API_VERSION}/shadowing/news`
  }
} as const;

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