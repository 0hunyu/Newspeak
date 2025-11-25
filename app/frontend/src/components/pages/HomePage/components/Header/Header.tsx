import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@hooks/api/useAuth.ts';
import { useSelector } from 'react-redux';
import type { RootState } from '@/types/store';
import Logo from './components/Logo';
import Navigation from './components/Navigation';
import ProfileMenu from './components/ProfileMenu';
import MobileMenu from './components/MobileMenu';
import styles from './Header.module.scss';

function Header() {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  
  const isLearningInProgress = useSelector((state: RootState) => state.learning.isLearningInProgress);

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const handleNavigate = (path: string) => {
    if (isLearningInProgress) {
      const shouldLeave = window.confirm('학습을 중단하고 이 페이지를 떠나시겠습니까?');
      if (!shouldLeave) {
        return;
      }
    }
    
    if ((path === '/learning' || path === '/dashboard' || path === '/wordbook') && !isAuthenticated) {
      sessionStorage.setItem('redirectAfterLogin', path);
      navigate('/login');
    } else {
      navigate(path);
    }
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const toggleProfileMenu = () => {
    setIsProfileMenuOpen(!isProfileMenuOpen);
  };

  const closeProfileMenu = () => {
    setIsProfileMenuOpen(false);
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Logo className={styles.logo} />
        
        <Navigation 
          isActive={isActive}
          onNavigate={handleNavigate}
          className={styles.centerNav}
        />
        
        <nav className={styles.rightNav}>
          {isAuthenticated && user ? (
            <ProfileMenu
              user={user}
              isMenuOpen={isProfileMenuOpen}
              onToggleMenu={toggleProfileMenu}
              onLogout={logout}
              onMenuClose={closeProfileMenu}
            />
          ) : (
            <a href="/login" className={styles.loginButton}>
              로그인
            </a>
          )}
        </nav>

        {/* Mobile Hamburger Button */}
        <button 
          className={`${styles.hamburger} ${isMobileMenuOpen ? styles.active : ''}`}
          onClick={toggleMobileMenu}
          aria-label="메뉴 토글"
        >
          <span className={styles.hamburgerLine}></span>
          <span className={styles.hamburgerLine}></span>
          <span className={styles.hamburgerLine}></span>
        </button>
      </div>

      <MobileMenu
        isOpen={isMobileMenuOpen}
        isAuthenticated={isAuthenticated}
        user={user}
        isActive={isActive}
        onNavigate={handleNavigate}
        onClose={closeMobileMenu}
        onLogout={logout}
      />
    </header>
  );
}

export default Header;