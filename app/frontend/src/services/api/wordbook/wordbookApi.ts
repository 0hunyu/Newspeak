import apiClient from '@services/client/apiClient';
import { ENDPOINTS } from '@services/config/endpoints';
import { ApiResponse } from '@/types';
import {
  WordbookResponse,
  WordbookQueryParams,
  AddWordsRequest,
  DeleteWordsRequest
} from '@/types/api';

export const wordbookApi = {
  getWords: async (params?: WordbookQueryParams): Promise<ApiResponse<WordbookResponse>> => {
    const queryParams = new URLSearchParams();

    if (params?.page !== undefined) {
      queryParams.append('page', params.page.toString());
    }
    if (params?.size !== undefined) {
      queryParams.append('size', params.size.toString());
    }
    if (params?.sortBy) {
      queryParams.append('sortBy', params.sortBy);
    }

    const queryString = queryParams.toString();
    const url = queryString ? `${ENDPOINTS.WORDBOOK.GET_WORDS}?${queryString}` : ENDPOINTS.WORDBOOK.GET_WORDS;

    const response = await apiClient.get(url);
    return response.data;
  },

  addWords: async (data: AddWordsRequest): Promise<ApiResponse<null>> => {
    const response = await apiClient.post(ENDPOINTS.WORDBOOK.ADD_WORDS, data);
    return response.data;
  },

  deleteWords: async (data: DeleteWordsRequest): Promise<ApiResponse<null>> => {
    const response = await apiClient.post(ENDPOINTS.WORDBOOK.DELETE_WORDS, data);
    return response.data;
  }
};