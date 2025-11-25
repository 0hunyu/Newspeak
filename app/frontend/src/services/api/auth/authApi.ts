import apiClient from '../../client/apiClient';
import { ENDPOINTS } from '@/constants/api';
import { ApiResponse, LoginApiResponse } from '@/types';

export const authApi = {
  // 카카오 로그인
  kakaoLogin: async (accessToken: string): Promise<ApiResponse<LoginApiResponse>> => {
    const response = await apiClient.post(ENDPOINTS.AUTH.LOGIN, {
      accessToken
    });
    return response.data;
  },

  // 로그아웃
  logout: async (): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(ENDPOINTS.AUTH.LOGOUT);
    return response.data;
  },

  // 토큰 재발급
  refreshToken: async (): Promise<ApiResponse<{ accessToken: string; refreshToken: string }>> => {
    const response = await apiClient.post(ENDPOINTS.AUTH.REFRESH);
    return response.data;
  }
};