import { PlayIconProps } from './PlayIcon.types';
import styles from './PlayIcon.module.scss';

function PlayIcon({
  size = 24,
  className,
  color
}: PlayIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      xmlns="http://www.w3.org/2000/svg"
      className={`${styles.icon} ${className || ''}`}
    >
      <path
        fill={color || 'currentColor'}
        d="M106.854 106.002a26.003 26.003 0 0 0-25.64 29.326c16 124 16 117.344 0 241.344a26.003 26.003 0 0 0 35.776 27.332l298-124a26.003 26.003 0 0 0 0-48.008l-298-124a26.003 26.003 0 0 0-10.136-1.994z"
      />
    </svg>
  );
}

export default PlayIcon;