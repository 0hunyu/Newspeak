import { useEffect, useCallback } from 'react';
import { useBeforeUnload } from 'react-router-dom';

interface UseNavigationBlockProps {
  when: boolean;
  message?: string;
}

export const useNavigationBlock = ({ 
  when, 
  message = '학습을 중단하고 이 페이지를 떠나시겠습니까?' 
}: UseNavigationBlockProps) => {
  // 브라우저 새로고침/닫기 방지
  useBeforeUnload(
    useCallback(
      (e: BeforeUnloadEvent) => {
        if (when) {
          e.preventDefault();
          e.returnValue = message;
        }
      },
      [when, message]
    ),
    { capture: true }
  );

  // 브라우저 뒤로가기 방지
  useEffect(() => {
    if (!when) return;

    const handlePopState = (e: PopStateEvent) => {
      e.preventDefault();
      const shouldLeave = window.confirm(message);
      if (!shouldLeave) {
        window.history.pushState(null, '', window.location.href);
      }
    };

    window.history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [when, message]);

  return {
    isBlocked: false
  };
};