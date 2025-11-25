import { CardProps } from './Card.types';
import styles from './Card.module.scss';

function Card({ 
  children, 
  variant = 'default',
  className = '',
  onClick 
}: CardProps) {
  const classNames = [
    styles.card,
    styles[variant],
    className
  ].filter(Boolean).join(' ');

  return (
    <div 
      className={classNames}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </div>
  );
}

export default Card;