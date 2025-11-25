// 에러 메시지 상수
export const ERROR_MESSAGES = {
  // Auth errors
  AUTH: {
    LOGIN_REQUIRED: '로그인이 필요합니다.',
    SESSION_EXPIRED: '세션이 만료되었습니다. 다시 로그인해주세요.',
    KAKAO_LOGIN_FAILED: '카카오 로그인에 실패했습니다.',
    KAKAO_SDK_INIT_FAILED: 'Kakao SDK 초기화 실패',
    LOGOUT_ERROR: '로그아웃 중 오류가 발생했습니다.'
  },
  
  // Learning flow errors
  LEARNING: {
    CATEGORIES_LOAD_FAILED: '카테고리를 불러올 수 없습니다.',
    KEYWORDS_LOAD_FAILED: '키워드를 불러올 수 없습니다.',
    WORDS_LOAD_FAILED: '학습 단어를 불러올 수 없습니다.',
    INVALID_WORD_COUNT: '단어 개수는 1-12개 사이여야 합니다.',
    CATEGORY_REQUIRED: '카테고리를 선택해주세요.',
    KEYWORD_REQUIRED: '키워드를 선택해주세요.',
    DIFFICULTY_REQUIRED: '난이도와 단어 개수를 설정해주세요.',
    SENTENCE_REQUIRED: '문장을 작성해주세요.'
  },
  
  // Recording errors
  RECORDING: {
    MIC_PERMISSION_REQUIRED: '마이크 권한이 필요합니다.',
    RECORDING_ERROR: '녹음 중 오류가 발생했습니다.',
    FILE_TOO_LARGE: '오디오 파일이 너무 큽니다. (최대 150MB)',
    NO_RECORDING_DATA: '녹음 데이터가 없습니다.'
  },
  
  // Submit errors
  SUBMIT: {
    SUBMIT_FAILED: '답변 제출에 실패했습니다.',
    NETWORK_ERROR: '네트워크 연결을 확인해주세요.',
    SERVER_ERROR: '서버 오류가 발생했습니다.'
  },
  
  // Default
  DEFAULT: '오류가 발생했습니다. 다시 시도해주세요.',
  UNKNOWN_ERROR: '알 수 없는 오류가 발생했습니다.'
} as const;

// HTTP 상태 코드별 에러 메시지
export const HTTP_ERROR_MESSAGES = {
  400: '잘못된 요청입니다.',
  401: '인증이 필요합니다.',
  403: '접근 권한이 없습니다.',
  404: '요청한 리소스를 찾을 수 없습니다.',
  408: '요청 시간이 초과되었습니다.',
  429: '너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요.',
  500: '서버에 오류가 발생했습니다.',
  502: '서버 게이트웨이 오류입니다.',
  503: '서버를 사용할 수 없습니다.',
  504: '서버 응답 시간이 초과되었습니다.'
} as const;