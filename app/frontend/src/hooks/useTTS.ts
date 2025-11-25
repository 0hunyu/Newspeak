import { useEffect, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppRootState, AppDispatch } from '@/store/store';
import {
  initializeTTS,
  speakText,
  speakWithChunks,
  pauseSpeech,
  resumeSpeech,
  cancelSpeech,
  updateSettings,
  setRate,
  setPitch,
  setVolume,
  setLanguage,
  setAutoPlay,
  selectVoice,
  addToQueue,
  clearQueue
} from '@/store/slices/ttsSlice';
import { ttsService, TTSOptions, TTSSettings, TTSEvent } from '@/services/tts';

interface UseTTSOptions {
  autoInitialize?: boolean;
  onStart?: (text: string) => void;
  onEnd?: (text: string) => void;
  onError?: (error: Error) => void;
  onBoundary?: (charIndex: number) => void;
}

export const useTTS = (options: UseTTSOptions = {}) => {
  const dispatch = useDispatch<AppDispatch>();
  const ttsState = useSelector((state: AppRootState) => state.tts);
  const {
    isSupported,
    isSpeaking,
    isPaused,
    currentText,
    settings,
    availableVoices,
    selectedVoiceIndex,
    queue,
    error
  } = ttsState;

  const { autoInitialize = true, onStart, onEnd, onError, onBoundary } = options;
  const isInitialized = useRef(false);

  // TTS 초기화
  useEffect(() => {
    if (autoInitialize && !isInitialized.current) {
      dispatch(initializeTTS());
      isInitialized.current = true;
    }
  }, [autoInitialize, dispatch]);

  // 이벤트 리스너 등록
  useEffect(() => {
    if (!isSupported) return;

    const handleStart = (event: TTSEvent) => {
      if (onStart && event.text) onStart(event.text);
    };

    const handleEnd = (event: TTSEvent) => {
      if (onEnd && event.text) onEnd(event.text);
    };

    const handleError = (event: TTSEvent) => {
      if (onError && event.error) onError(event.error);
    };

    const handleBoundary = (event: TTSEvent) => {
      if (onBoundary && event.charIndex !== undefined) onBoundary(event.charIndex);
    };

    ttsService.addEventListener('start', handleStart);
    ttsService.addEventListener('end', handleEnd);
    ttsService.addEventListener('error', handleError);
    ttsService.addEventListener('boundary', handleBoundary);

    return () => {
      ttsService.removeEventListener('start', handleStart);
      ttsService.removeEventListener('end', handleEnd);
      ttsService.removeEventListener('error', handleError);
      ttsService.removeEventListener('boundary', handleBoundary);
    };
  }, [isSupported, onStart, onEnd, onError, onBoundary]);

  // 텍스트 음성 변환
  const speak = useCallback(
    async (text: string, options?: TTSOptions) => {
      if (!isSupported) {
        console.error('TTS is not supported in this browser');
        return;
      }

      const mergedOptions: TTSOptions = {
        rate: settings.rate,
        pitch: settings.pitch,
        volume: settings.volume,
        lang: options?.lang || settings.language,
        ...options
      };

      // 선택된 음성이 있으면 적용
      if (selectedVoiceIndex !== null && availableVoices[selectedVoiceIndex]) {
        mergedOptions.voice = availableVoices[selectedVoiceIndex];
      }

      await dispatch(speakText({ text, options: mergedOptions }));
    },
    [isSupported, settings, selectedVoiceIndex, availableVoices, dispatch]
  );

  // 하이라이트와 함께 음성 재생
  const speakWithHighlight = useCallback(
    async (element: HTMLElement) => {
      const text = element.textContent || '';
      if (!text) return;

      // 원래 스타일 저장
      const originalStyle = {
        backgroundColor: element.style.backgroundColor,
        color: element.style.color,
        transition: element.style.transition
      };

      // 하이라이트 적용
      element.style.transition = 'all 0.3s ease';
      element.style.backgroundColor = '#FFF3CD';
      element.style.color = '#856404';

      let timeoutId: number | null = null;

      try {
        await speak(text);
      } finally {
        timeoutId = window.setTimeout(() => {
          if (element.isConnected) {
            element.style.backgroundColor = originalStyle.backgroundColor;
            element.style.color = originalStyle.color;
            element.style.transition = originalStyle.transition;
          }
        }, 300);
      }

      return () => {
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
      };
    },
    [speak]
  );

  const speakLongText = useCallback(
    async (text: string, chunkSize?: number) => {
      if (!isSupported) {
        console.error('TTS is not supported in this browser');
        return;
      }

      await dispatch(speakWithChunks({ text, chunkSize }));
    },
    [isSupported, dispatch]
  );

  // 일시정지
  const pause = useCallback(() => {
    dispatch(pauseSpeech());
  }, [dispatch]);

  // 재개
  const resume = useCallback(() => {
    dispatch(resumeSpeech());
  }, [dispatch]);

  // 정지
  const cancel = useCallback(() => {
    dispatch(cancelSpeech());
  }, [dispatch]);

  // 토글 (재생/일시정지)
  const togglePlayPause = useCallback(() => {
    if (isSpeaking) {
      if (isPaused) {
        resume();
      } else {
        pause();
      }
    }
  }, [isSpeaking, isPaused, pause, resume]);

  // 설정 업데이트
  const updateTTSSettings = useCallback(
    (newSettings: Partial<TTSSettings>) => {
      dispatch(updateSettings(newSettings));
    },
    [dispatch]
  );

  // 속도 설정
  const setSpeed = useCallback(
    (rate: number) => {
      dispatch(setRate(rate));
    },
    [dispatch]
  );

  // 음높이 설정
  const setTone = useCallback(
    (pitch: number) => {
      dispatch(setPitch(pitch));
    },
    [dispatch]
  );

  // 볼륨 설정
  const setTTSVolume = useCallback(
    (volume: number) => {
      dispatch(setVolume(volume));
    },
    [dispatch]
  );

  // 언어 설정
  const setTTSLanguage = useCallback(
    (language: 'ko-KR' | 'en-US') => {
      dispatch(setLanguage(language));
    },
    [dispatch]
  );

  // 음성 선택
  const selectTTSVoice = useCallback(
    (voiceIndex: number) => {
      dispatch(selectVoice(voiceIndex));
    },
    [dispatch]
  );

  // 자동 재생 설정
  const setTTSAutoPlay = useCallback(
    (autoPlay: boolean) => {
      dispatch(setAutoPlay(autoPlay));
    },
    [dispatch]
  );

  // 큐에 추가
  const addTextToQueue = useCallback(
    (text: string) => {
      dispatch(addToQueue(text));
      ttsService.addToQueue(text, {
        rate: settings.rate,
        pitch: settings.pitch,
        volume: settings.volume,
        lang: settings.language
      });
    },
    [dispatch, settings]
  );

  // 큐 비우기
  const clearTextQueue = useCallback(() => {
    dispatch(clearQueue());
  }, [dispatch]);

  // 언어별 음성 가져오기
  const getVoicesByLanguage = useCallback(
    (lang: string) => {
      return availableVoices.filter(voice => voice.lang.startsWith(lang));
    },
    [availableVoices]
  );

  return {
    // 상태
    isSupported,
    isSpeaking,
    isPaused,
    currentText,
    settings,
    availableVoices,
    selectedVoiceIndex,
    queue,
    error,

    // 기본 기능
    speak,
    speakWithHighlight,
    speakLongText,
    pause,
    resume,
    cancel,
    togglePlayPause,

    // 설정
    updateSettings: updateTTSSettings,
    setSpeed,
    setTone,
    setVolume: setTTSVolume,
    setLanguage: setTTSLanguage,
    selectVoice: selectTTSVoice,
    setAutoPlay: setTTSAutoPlay,

    // 큐 관리
    addToQueue: addTextToQueue,
    clearQueue: clearTextQueue,

    // 유틸리티
    getVoicesByLanguage
  };
};