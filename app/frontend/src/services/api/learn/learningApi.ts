import apiClient from '@services/client/apiClient';
import { ENDPOINTS } from '@/constants/api';
import { ApiResponse, Category, Keyword } from '@/types';
import { GetKeywordsParams, GetLearningWordsParams, SubmitAnswerResponse, LearningWordsApiResponse } from '@/types/api';

export const learningApi = {
  // 1단계: 카테고리 조회
  getCategories: async (): Promise<ApiResponse<Category[]>> => {
    const response = await apiClient.get(ENDPOINTS.PLAY.CATEGORIES);
    return response.data;
  },

  // 2단계: 키워드 조회 (선택한 카테고리 기반)
  getKeywords: async (params: GetKeywordsParams): Promise<ApiResponse<Keyword[]>> => {
    const response = await apiClient.get(ENDPOINTS.PLAY.KEYWORDS, {
      params: { newsCategory: params.newsCategory }
    });
    return response.data;
  },

  // 3단계: 학습용 단어 조회 (난이도/개수 설정)
  getLearningWords: async (params: GetLearningWordsParams): Promise<ApiResponse<LearningWordsApiResponse>> => {
    const { category, subCategory, difficulty, count } = params;

    // 파라미터 검증
    if (count < 1 || count > 12) {
      throw new Error('단어 개수는 1-12개 사이여야 합니다.');
    }

    const response = await apiClient.get(ENDPOINTS.LEARN.KEYWORDS, {
      params: {
        category,
        subCategory,
        difficulty,
        count
      }
    });
    return response.data;
  },

  // 4단계: 답변 제출 (녹음 파일)
  submitAnswer: async (formData: FormData): Promise<SubmitAnswerResponse> => {
    const response = await apiClient.post(
      ENDPOINTS.LEARN.SUBMIT_ANSWER,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    return response.data;
  }
};