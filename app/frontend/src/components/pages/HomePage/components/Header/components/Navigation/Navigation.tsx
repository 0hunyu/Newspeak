import styles from './Navigation.module.scss';

interface NavigationProps {
  isActive: (path: string) => boolean;
  onNavigate: (path: string) => void;
  className?: string;
}

function Navigation({ isActive, onNavigate, className }: NavigationProps) {
  const navItems = [
    { path: '/', label: '홈' },
    { path: '/learning', label: '학습' },
    { path: '/wordbook', label: '단어장' },
    { path: '/youtube', label: '쉐도잉' },
    { path: '/dashboard', label: '대시보드' },
    { path: '/intro', label: '소개' },
  ];

  return (
    <nav className={`${styles.navigation} ${className || ''}`}>
      {navItems.map(({ path, label }) => (
        <button
          key={path}
          onClick={() => onNavigate(path)}
          className={isActive(path) ? styles.active : ''}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}

export default Navigation;