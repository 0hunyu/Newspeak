interface KakaoAuth {
  login: (settings: {
    success: (authObj: { access_token: string }) => void;
    fail: (err: Error | { error: string; error_description: string }) => void;
  }) => void;
  logout: () => void;
  getAccessToken: () => string | null;
}

interface KakaoSDK {
  init: (appKey: string) => void;
  isInitialized: () => boolean;
  Auth: KakaoAuth;
}

interface Window {
  Kakao: KakaoSDK;
}

// Vite 환경 변수 타입 정의
interface ImportMetaEnv {
  VITE_YOUTUBE_API_KEY: any;
  readonly VITE_KAKAO_JS_KEY: string;
  readonly VITE_API_BASE_URL: string;
  readonly VITE_APP_TITLE: string;
  readonly VITE_APP_DESCRIPTION: string;
  readonly VITE_NODE_ENV: string;
}


interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.module.scss' {
  const classes: { [key: string]: string };
  export default classes;
}

declare module '*.svg' {
  const content: string;
  export default content;
}

declare module '*.png' {
  const content: string;
  export default content;
}

declare module '*.jpg' {
  const content: string;
  export default content;
}

declare module '*.jpeg' {
  const content: string;
  export default content;
}

declare module '*.gif' {
  const content: string;
  export default content;
}

declare module '*.webp' {
  const content: string;
  export default content;
}

declare module '*.otf' {
  const content: string;
  export default content;
}

declare module '*.ttf' {
  const content: string;
  export default content;
}

declare module '*.woff' {
  const content: string;
  export default content;
}

declare module '*.woff2' {
  const content: string;
  export default content;
}