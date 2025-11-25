import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/api/useAuth';
import Button from '@/components/atoms/Button';
import Text from '@/components/atoms/Text';
import styles from './LoginPage.module.scss';

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      const redirectPath = sessionStorage.getItem('redirectAfterLogin');
      const from = redirectPath || location.state?.from?.pathname || '/';
      
      sessionStorage.removeItem('redirectAfterLogin');
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location.state]);

  return (
    <div className={styles.container}>
      <div className={styles.loginBox}>
        <Text as="h1" size="4xl" weight="bold" color="primary" align="center">
            NewsPeaking
        </Text>
        <Text size="base" color="secondary" align="center" className={styles.subtitle}>
          카카오 계정으로 간편하게 로그인하세요
        </Text>
        
        <Button 
          variant="kakao"
          size="large"
          fullWidth
          onClick={login}
          disabled={isLoading}
        >
          {isLoading ? '로그인 중...' : '카카오 로그인'}
        </Button>
      </div>
    </div>
  );
}

export default LoginPage;