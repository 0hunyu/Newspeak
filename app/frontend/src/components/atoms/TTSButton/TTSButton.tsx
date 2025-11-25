import { useCallback, useEffect } from 'react';
import { useTTS } from '@/hooks/useTTS';
import VoicePlayIcon from '@/components/atoms/VoicePlayIcon';
import { TTSButtonProps } from './TTSButton.types';
import styles from './TTSButton.module.scss';

function TTSButton({
  text,
  size = 'medium',
  variant = 'icon',
  autoPlay = false,
  language = 'auto',
  className,
  disabled = false,
  onStart,
  onEnd,
  label = '듣기'
}: TTSButtonProps) {
  const { speak, cancel, isSpeaking, currentText, isSupported } = useTTS();

  const isCurrentlyPlaying = isSpeaking && currentText === text;

  useEffect(() => {
    if (isCurrentlyPlaying) {
      onStart?.();
    } else if (!isSpeaking && currentText === null) {
      onEnd?.();
    }
  }, [isCurrentlyPlaying, isSpeaking, currentText, onStart, onEnd]);

  const detectLanguage = useCallback((text: string): 'ko-KR' | 'en-US' => {
    const koreanPattern = /[가-힣]/;
    return koreanPattern.test(text) ? 'ko-KR' : 'en-US';
  }, []);

  const handleClick = useCallback(async () => {
    if (disabled || !isSupported) return;

    if (isCurrentlyPlaying) {
      cancel();
      return;
    }

    if (isSpeaking) {
      cancel();
    }

    const lang = language === 'auto' ? detectLanguage(text) : language;
    await speak(text, { lang });
  }, [
    disabled,
    isSupported,
    isCurrentlyPlaying,
    isSpeaking,
    cancel,
    speak,
    text,
    language,
    detectLanguage
  ]);

  useEffect(() => {
    if (autoPlay && isSupported && text) {
      const lang = language === 'auto' ? detectLanguage(text) : language;
      speak(text, { lang }).catch((error) => {
        console.error('Auto-play TTS failed:', error);
      });
    }
  }, [autoPlay, isSupported, text, language, detectLanguage, speak]);

  useEffect(() => {
    return () => {
      if (isCurrentlyPlaying) {
        cancel();
      }
    };
  }, [isCurrentlyPlaying, cancel]);

  if (!isSupported) {
    return null;
  }

  const buttonClassName = `
    ${styles.button}
    ${styles[size]}
    ${styles[variant]}
    ${isCurrentlyPlaying ? styles.playing : ''}
    ${disabled ? styles.disabled : ''}
    ${className || ''}
  `.trim();

  return (
    <button
      type="button"
      className={buttonClassName}
      onClick={handleClick}
      disabled={disabled}
      aria-label={isCurrentlyPlaying ? '정지' : label}
      title={isCurrentlyPlaying ? '정지' : label}
    >
      {(variant === 'icon' || variant === 'both') && (
        <VoicePlayIcon
          size={size === 'small' ? 20 : size === 'medium' ? 24 : 28}
          color={isCurrentlyPlaying ? '#FFFFFF' : '#6C63FF'}
        />
      )}
      {(variant === 'text' || variant === 'both') && (
        <span className={styles.label}>
          {isCurrentlyPlaying ? '정지' : label}
        </span>
      )}
    </button>
  );
}

export default TTSButton;