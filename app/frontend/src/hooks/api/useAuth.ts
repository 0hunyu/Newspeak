import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { authApi } from '@services/api/auth';
import { kakaoLogin, kakaoLogout, initKakao } from '@utils/kakaoAuth';
import { transformUserFromApi } from '@utils/userTransform';
import { loginStart, loginSuccess, loginFailure } from '@store/slices/userSlice';
import { AppDispatch, AppRootState } from '@store/store';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { currentUser, isAuthenticated, isLoading, error } = useSelector((state: AppRootState) => state.user);

  // 컴포넌트 마운트 시 로딩 상태 초기화
  useEffect(() => {
    if (isLoading && !isAuthenticated) {
      dispatch(loginFailure('로그인이 중단되었습니다.'));
    }
  }, []);

  // 카카오 로그인
  const handleKakaoLogin = async (): Promise<void> => {
    try {
      dispatch(loginStart());
      
      if (!initKakao()) {
        throw new Error('Kakao SDK 초기화 실패');
      }

      const kakaoAccessToken = await kakaoLogin();
      
      const response = await authApi.kakaoLogin(kakaoAccessToken);
      
      if (response.data && response.data.user) {
        const userData = transformUserFromApi(response.data.user);
        
        dispatch(loginSuccess(userData));
      } else {
        throw new Error(response.message || '로그인 실패');
      }
    } catch (error: unknown) {
      console.error('Login error:', error);
      const errorMessage = error instanceof Error ? error.message : '로그인 중 오류가 발생했습니다.';
      dispatch(loginFailure(errorMessage));
    }
  };

  // 로그아웃
  const handleLogout = async (): Promise<void> => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Backend logout error:', error);
    }
    
    try {
      kakaoLogout();
    } catch (error) {
      console.error('Kakao logout error:', error);
    }
    
    sessionStorage.removeItem('redirectAfterLogin');
    
    localStorage.removeItem('persist:root');
    
    window.location.href = '/';
  };

  return {
    user: currentUser,
    isAuthenticated,
    isLoading,
    error,
    login: handleKakaoLogin,
    logout: handleLogout
  };
};