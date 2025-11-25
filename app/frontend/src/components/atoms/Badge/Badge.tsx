import { BadgeProps } from './Badge.types';
import styles from './Badge.module.scss';

function Badge({ children, variant = 'primary', size = 'medium' }: BadgeProps) {
  const classNames = [
    styles.badge,
    styles[variant],
    styles[size]
  ].filter(Boolean).join(' ');

  return (
    <span className={classNames}>
      {children}
    </span>
  );
}

export default Badge;