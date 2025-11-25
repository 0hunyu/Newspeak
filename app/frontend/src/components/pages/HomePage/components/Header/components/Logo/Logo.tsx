import styles from './Logo.module.scss';

interface LogoProps {
  className?: string;
}

function Logo({ className }: LogoProps) {
  return (
    <a href="/" className={`${styles.logo} ${className || ''}`}>
      <img 
        src="/main-logo.png" 
        alt="NewsPeaking" 
        className={styles.logoFull}
      />
      <img 
        src="/main-icon.png" 
        alt="NewsPeaking" 
        className={styles.logoIcon}
      />
    </a>
  );
}

export default Logo;