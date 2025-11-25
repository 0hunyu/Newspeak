import { AudioControlButtonProps } from './AudioControlButton.types';
import VoiceRecordIcon from '@/components/atoms/VoiceRecordIcon';
import PlayIcon from '@/components/atoms/PlayIcon';
import styles from './AudioControlButton.module.scss';

function AudioControlButton({
  mode,
  isActive = false,
  size = 'large',
  onToggle,
  disabled = false
}: AudioControlButtonProps) {
  const handleClick = () => {
    if (!disabled) {
      onToggle?.();
    }
  };

  const getButtonClass = () => {
    const classes = [
      styles.audioControlButton,
      styles[size],
      styles[mode],
      isActive && styles.active,
      disabled && styles.disabled
    ].filter(Boolean);

    return classes.join(' ');
  };

  const renderIcon = () => {
    if (mode === 'record') {
      return isActive ? (
        <div className={styles.stopIcon} />
      ) : (
        <VoiceRecordIcon size={size === 'large' ? 32 : size === 'medium' ? 24 : 20} />
      );
    } else {
      return isActive ? (
        <div className={styles.pauseIcon} />
      ) : (
        <PlayIcon size={size === 'large' ? 32 : size === 'medium' ? 24 : 20} />
      );
    }
  };

  return (
    <button
      className={getButtonClass()}
      onClick={handleClick}
      disabled={disabled}
    >
      <div className={styles.outerRing}>
        <div className={styles.innerCircle}>
          {renderIcon()}
        </div>
      </div>
      {isActive && (
        <div className={styles.pulseRing} />
      )}
    </button>
  );
}

export default AudioControlButton;