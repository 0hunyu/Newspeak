import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User } from '@/types';
import styles from './ProfileMenu.module.scss';

interface ProfileMenuProps {
  user: User;
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onLogout: () => void;
  onMenuClose: () => void;
}

function ProfileMenu({ 
  user, 
  isMenuOpen, 
  onToggleMenu, 
  onLogout, 
  onMenuClose 
}: ProfileMenuProps) {
  const profileRef = useRef<HTMLDivElement>(null);

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        onMenuClose();
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen, onMenuClose]);

  const handleLogout = () => {
    onLogout();
    onMenuClose();
  };

  return (
    <div className={styles.profileContainer}>
      <span className={styles.nickname}>
        {user.name} 님
      </span>
      <div className={styles.profileWrapper} ref={profileRef}>
        <button
          onClick={onToggleMenu}
          className={styles.profileButton}
          aria-label="프로필 메뉴"
        >
          <img
            src={user.profileImage || 'https://via.placeholder.com/40x40/6366f1/ffffff?text=👤'}
            alt={`${user.name} 프로필`}
            className={styles.profileImage}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = 'https://via.placeholder.com/40x40/6366f1/ffffff?text=👤';
            }}
          />
        </button>
        
        <AnimatePresence mode="wait">
          {isMenuOpen && (
            <motion.div 
              className={styles.profileDropdown}
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -5 }}
              transition={{ 
                duration: 0.2,
                ease: "easeOut"
              }}
              style={{ transformOrigin: "top right" }}
            >
              <motion.button 
                onClick={handleLogout}
                className={styles.dropdownItem}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15 }}
              >
                <motion.span
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ 
                    fontWeight: 600,
                    color: "var(--color-primary)"
                  }}
                  transition={{ 
                    delay: isMenuOpen ? 0.05 : 0, 
                    duration: 0.2 
                  }}
                >
                  로그아웃
                </motion.span>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default ProfileMenu;