import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/store/store';
import TTSIcon from '@/components/atoms/TTSIcon';
import TTSSettings from '@/components/organisms/TTSSettings';
import { initializeTTS } from '@/store/slices/ttsSlice';
import styles from './TTSSettingsButton.module.scss';

function TTSSettingsButton() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    // TTS 초기화
    dispatch(initializeTTS());
  }, [dispatch]);

  useEffect(() => {
    const visiblePaths = [
      '/wordbook',
      '/learning/category',
      '/youtube',
      '/news'
    ];

    const shouldShow = visiblePaths.some(path => location.pathname.includes(path)) &&
      (location.pathname.includes('/sentence') || 
       location.pathname.includes('/result') ||
       location.pathname === '/wordbook' ||
       location.pathname === '/youtube' ||
       location.pathname === '/news');

    setIsVisible(shouldShow);
  }, [location.pathname]);

  if (!isVisible) return null;

  return (
    <div className={styles.buttonContainer}>
      <button
        className={styles.settingsButton}
        onClick={() => setIsSettingsOpen(!isSettingsOpen)}
        aria-label="TTS 설정 토글"
      >
        <TTSIcon width={32} height={32} />
      </button>

      <TTSSettings
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}

export default TTSSettingsButton;