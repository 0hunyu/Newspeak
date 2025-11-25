import apiClient from '@services/client/apiClient';
import { ENDPOINTS } from '@/constants/api';
import { ApiResponse } from '@/types';
import { Subtitle } from '@/components/molecules/YouTubePlayer/SubtitleList';
import { ApiNewsResponse, SubmitAnswerResponse } from '@/types/api';

export const shadowingApi = {
  getSubtitles: async (videoId: String): Promise<ApiResponse<Subtitle[]>> => {
    const response = await apiClient.get(ENDPOINTS.SHADOWING.SUBTITLES, {
      params: { videoId: videoId }
    });
    return response.data;
  },
  getNewsData: async (): Promise<ApiNewsResponse> => {
    const response = await apiClient.get(ENDPOINTS.SHADOWING.NEWS);
    return response.data;
  },
  submitAnswer: async (formData: FormData): Promise<SubmitAnswerResponse> => {
    const response = await apiClient.post(
      ENDPOINTS.SHADOWING.SUBMIT_ANSWER,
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