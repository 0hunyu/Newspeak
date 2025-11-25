import apiClient from '@services/client/apiClient';
import { ENDPOINTS } from '@services/config/endpoints';
import { ApiResponse } from '@/types';
import { DashboardData } from '@/types/api';

export const dashboardApi = {
  getStatistics: async (): Promise<ApiResponse<DashboardData>> => {
    const response = await apiClient.get(ENDPOINTS.DASHBOARD.STATISTICS);
    return response.data;
  },
};