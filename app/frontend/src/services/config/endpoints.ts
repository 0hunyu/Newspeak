const API_VERSION = '/api/v1';

export const ENDPOINTS = {
  AUTH: {
    LOGIN: `${API_VERSION}/auth/login`,
    LOGOUT: `${API_VERSION}/auth/sessions`,
    REFRESH: `${API_VERSION}/auth/refresh`
  },
  PLAY: {
    CATEGORIES: `${API_VERSION}/play/category`,
    KEYWORDS: `${API_VERSION}/play/keyword`
  },
  LEARN: {
    KEYWORDS: `${API_VERSION}/learn/keyword`,
    SUBMIT_ANSWER: `${API_VERSION}/learn/answer-submit`
  },
  DASHBOARD: {
    STATISTICS: `${API_VERSION}/learning-history/statistics`
  },
  WORDBOOK: {
    GET_WORDS: `${API_VERSION}/wordbook`,
    ADD_WORDS: `${API_VERSION}/wordbook`,
    DELETE_WORDS: `${API_VERSION}/wordbook/delete`
  }
};