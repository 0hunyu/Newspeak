import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppRootState, AppDispatch } from '@/store/store';
import { 
  setRate, 
  setPitch, 
  setVolume, 
  selectVoice,
  setLanguage
} from '@/store/slices/ttsSlice';
import styles from './TTSSettings.module.scss';

interface TTSSettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

function TTSSettings({ isOpen, onClose }: TTSSettingsProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { settings, availableVoices, selectedVoiceIndex } = useSelector(
    (state: AppRootState) => state.tts
  );

  const [localSettings, setLocalSettings] = useState({
    rate: settings.rate,
    pitch: settings.pitch,
    volume: settings.volume,
    language: settings.language as 'en-US' | 'en-GB'
  });

  // settings가 변경될 때 localSettings 동기화
  useEffect(() => {
    setLocalSettings({
      rate: settings.rate,
      pitch: settings.pitch,
      volume: settings.volume,
      language: settings.language as 'en-US' | 'en-GB'
    });
  }, [settings]);

  // 학습 플랫폼에 적합한 고품질 음성만 선별
  const qualityVoices = availableVoices.filter((voice: SpeechSynthesisVoice) => {
    const name = voice.name.toLowerCase();
    const lang = voice.lang.toLowerCase();
    
    // 고품질 음성만 선별 (Google, Microsoft, Apple 등)
    const isQualityVoice = 
      name.includes('google') ||
      name.includes('microsoft') ||
      name.includes('apple') ||
      name.includes('enhanced') ||
      name.includes('premium') ||
      name.includes('neural') ||
      (!name.includes('espeak') && !name.includes('espeak'));
    
    // 영어 음성만
    const isEnglish = lang.startsWith('en');
    
    return isQualityVoice && isEnglish;
  });

  const groupedVoices = qualityVoices.reduce((acc: Record<string, SpeechSynthesisVoice[]>, voice: SpeechSynthesisVoice) => {
    const lang = voice.lang.toLowerCase();
    let accent = 'other';
    
    if (lang.includes('us') || lang.includes('en-us')) {
      accent = 'american';
    } else if (lang.includes('gb') || lang.includes('uk') || lang.includes('en-gb')) {
      accent = 'british';
    }
    
    if (!acc[accent]) acc[accent] = [];
    acc[accent].push(voice);
    return acc;
  }, {} as Record<string, SpeechSynthesisVoice[]>);

  const handleRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setLocalSettings(prev => ({ ...prev, rate: value }));
    dispatch(setRate(value));
  };

  const handlePitchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setLocalSettings(prev => ({ ...prev, pitch: value }));
    dispatch(setPitch(value));
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setLocalSettings(prev => ({ ...prev, volume: value }));
    dispatch(setVolume(value));
  };

  const handleVoiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const index = parseInt(e.target.value);
    const selectedVoice = availableVoices[index];
    
    dispatch(selectVoice(index));
    
    // 선택된 음성에 따라 언어 자동 설정
    if (selectedVoice) {
      const lang = selectedVoice.lang.toLowerCase();
      if (lang.includes('gb') || lang.includes('uk')) {
        setLocalSettings(prev => ({ ...prev, language: 'en-GB' }));
      } else {
        setLocalSettings(prev => ({ ...prev, language: 'en-US' }));
      }
    }
  };

  const handleLanguageChange = (lang: 'en-US' | 'en-GB') => {
    setLocalSettings(prev => ({ ...prev, language: lang }));
    // Redux store에는 en-US만 저장 (ttsSlice 타입 제한으로)
    dispatch(setLanguage('en-US'));
    
    // 언어 변경시 해당 언어의 첫 번째 음성으로 자동 설정
    const targetAccent = lang === 'en-GB' ? 'british' : 'american';
    const targetVoices = groupedVoices[targetAccent];
    
    if (targetVoices && targetVoices.length > 0) {
      const firstVoiceIndex = availableVoices.indexOf(targetVoices[0]);
      if (firstVoiceIndex !== -1) {
        dispatch(selectVoice(firstVoiceIndex));
      }
    }
  };

  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      
      if (settingsRef.current && !settingsRef.current.contains(target)) {
        const settingsButton = document.querySelector('[aria-label*="TTS"]');
        if (settingsButton && !settingsButton.contains(target)) {
          onClose();
        }
      }
    };

    if (isOpen) {
      // 약간의 지연을 두어 버튼 클릭과 외부 클릭이 겹치지 않도록 함
      const timeoutId = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside);
      }, 100);
      
      return () => {
        clearTimeout(timeoutId);
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      ref={settingsRef}
      className={styles.settingsCard}
    >
        <div className={styles.content}>
          <div className={styles.settingGroup}>
            <label className={styles.label}>음성 선택</label>
            <select 
              className={styles.select}
              value={selectedVoiceIndex ?? ''}
              onChange={handleVoiceChange}
            >
              <option value="" disabled>음성을 선택하세요</option>
              
              {groupedVoices.american && groupedVoices.american.length > 0 && (
                <optgroup label="미국식 발음 (American English)">
                  {groupedVoices.american.map((voice) => {
                    const globalIndex = availableVoices.indexOf(voice);
                    const displayName = voice.name.replace(/\s*\([^)]*\)/g, '').trim();
                    return (
                      <option key={globalIndex} value={globalIndex}>
                        {displayName}
                      </option>
                    );
                  })}
                </optgroup>
              )}
              
              {groupedVoices.british && groupedVoices.british.length > 0 && (
                <optgroup label="영국식 발음 (British English)">
                  {groupedVoices.british.map((voice) => {
                    const globalIndex = availableVoices.indexOf(voice);
                    const displayName = voice.name.replace(/\s*\([^)]*\)/g, '').trim();
                    return (
                      <option key={globalIndex} value={globalIndex}>
                        {displayName}
                      </option>
                    );
                  })}
                </optgroup>
              )}
              
              {groupedVoices.other && groupedVoices.other.length > 0 && (
                <optgroup label="기타 영어 발음">
                  {groupedVoices.other.map((voice) => {
                    const globalIndex = availableVoices.indexOf(voice);
                    const displayName = voice.name.replace(/\s*\([^)]*\)/g, '').trim();
                    return (
                      <option key={globalIndex} value={globalIndex}>
                        {displayName}
                      </option>
                    );
                  })}
                </optgroup>
              )}
            </select>
          </div>

          <div className={styles.settingGroup}>
            <label className={styles.label}>발음 종류</label>
            <div className={styles.radioGroup}>
              <label className={styles.radioLabel}>
                <input
                  type="radio"
                  name="accent"
                  value="en-US"
                  checked={localSettings.language === 'en-US'}
                  onChange={() => handleLanguageChange('en-US')}
                />
                <span>미국식</span>
              </label>
              <label className={styles.radioLabel}>
                <input
                  type="radio"
                  name="accent"
                  value="en-GB"
                  checked={localSettings.language === 'en-GB'}
                  onChange={() => handleLanguageChange('en-GB')}
                />
                <span>영국식</span>
              </label>
            </div>
          </div>

          <div className={styles.settingGroup}>
            <div className={styles.labelRow}>
              <label className={styles.label}>속도</label>
              <span className={styles.value}>{localSettings.rate.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={localSettings.rate}
              onChange={handleRateChange}
              className={styles.slider}
            />
          </div>

          <div className={styles.settingGroup}>
            <div className={styles.labelRow}>
              <label className={styles.label}>높이</label>
              <span className={styles.value}>{localSettings.pitch.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={localSettings.pitch}
              onChange={handlePitchChange}
              className={styles.slider}
            />
          </div>

          <div className={styles.settingGroup}>
            <div className={styles.labelRow}>
              <label className={styles.label}>음량</label>
              <span className={styles.value}>{Math.round(localSettings.volume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={localSettings.volume}
              onChange={handleVolumeChange}
              className={styles.slider}
            />
          </div>
        </div>
    </div>
  );
}

export default TTSSettings;