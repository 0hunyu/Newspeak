import { User } from '@/types';
import styles from './MobileMenu.module.scss';

interface MobileMenuProps {
  isOpen: boolean;
  isAuthenticated: boolean;
  user: User | null;
  isActive: (path: string) => boolean;
  onNavigate: (path: string) => void;
  onClose: () => void;
  onLogout: () => void;
}

function MobileMenu({ 
  isOpen, 
  isAuthenticated, 
  user, 
  isActive, 
  onNavigate, 
  onClose,
  onLogout 
}: MobileMenuProps) {
  const navItems = [
    { path: '/', label: '홈' },
    { path: '/intro', label: '소개' },
    { path: '/learning', label: '학습' },
    { path: '/wordbook', label: '단어장' },
    { path: '/youtube', label: '쉐도잉' },
    { path: '/dashboard', label: '대시보드' },
  ];

  const handleNavigate = (path: string) => {
    onNavigate(path);
    onClose();
  };

  const handleLogout = () => {
    onLogout();
    onClose();
  };

  return (
    <>
      {/* Mobile Menu */}
      <div className={`${styles.mobileMenu} ${isOpen ? styles.open : ''}`}>
        <nav className={styles.mobileNav}>
          {/* 상단에 프로필 영역 */}
          {isAuthenticated && user ? (
            <div className={styles.mobileProfileContainer}>
              <div className={styles.mobileProfileInfo}>
                <img 
                  src={user.profileImage || 'https://via.placeholder.com/32x32/6366f1/ffffff?text=👤'} 
                  alt={`${user.name} 프로필`}
                  className={styles.mobileProfileImage}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://via.placeholder.com/32x32/6366f1/ffffff?text=👤';
                  }}
                />
                <span className={styles.mobileNickname}>{user.name}</span>
              </div>
              <button 
                onClick={handleLogout}
                className={styles.mobileLogoutButton}
              >
                로그아웃
              </button>
            </div>
          ) : (
            <button 
              onClick={() => handleNavigate('/login')}
              className={styles.mobileLoginButton}
            >
              로그인
            </button>
          )}
          
          {/* 네비게이션 메뉴들 */}
          {navItems.map(({ path, label }) => (
            <button
              key={path}
              onClick={() => handleNavigate(path)}
              className={`${styles.mobileNavButton} ${isActive(path) ? styles.active : ''}`}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div 
          className={styles.mobileMenuOverlay}
          onClick={onClose}
        />
      )}
    </>
  );
}

export default MobileMenu;