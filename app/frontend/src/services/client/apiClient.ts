import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { ENDPOINTS } from '@services/config';
import { APP_CONFIG, API_CONFIG, HTTP_ERROR_MESSAGES } from '@/constants';

const apiClient: AxiosInstance = axios.create({
  baseURL: APP_CONFIG.API_BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    return config;
  },
  (error: AxiosError) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry &&
        originalRequest.url && !originalRequest.url.includes(ENDPOINTS.AUTH.REFRESH)) {
      originalRequest._retry = true;

      try {
        await apiClient.post(ENDPOINTS.AUTH.REFRESH);
        return apiClient(originalRequest);
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    if (error.response?.status) {
      const status = error.response.status as keyof typeof HTTP_ERROR_MESSAGES;
      const errorMessage = HTTP_ERROR_MESSAGES[status] || HTTP_ERROR_MESSAGES[500];
      console.error(`HTTP ${status}:`, errorMessage, error.response.data);
    }

    if (!error.response) {
      console.error('Network error:', error.message);
    }

    return Promise.reject(error);
  }
);

export default apiClient;