export const initKakao = (): boolean => {
  const kakaoKey = import.meta.env.VITE_KAKAO_JS_KEY;
  
  if (!window.Kakao) {
    return false;
  }

  if (!window.Kakao.isInitialized()) {
    window.Kakao.init(kakaoKey);
  }

  return true;
};

export const kakaoLogin = (): Promise<string> => {
  return new Promise<string>((resolve, reject) => {
    if (!window.Kakao) {
      reject(new Error('Kakao SDK not loaded'));
      return;
    }

    window.Kakao.Auth.login({
      success: (authObj) => {
        resolve(authObj.access_token);
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
};

export const kakaoLogout = (): void => {
  if (!window.Kakao || !window.Kakao.Auth) {
    return;
  }

  try {
    if (window.Kakao.Auth.getAccessToken()) {
      window.Kakao.Auth.logout();
    }
  } catch (error) {
    console.warn('Kakao logout error:', error);
  }
};