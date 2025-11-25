import { useState, useEffect, useRef, useCallback } from 'react';
import { AudioRecorder } from '@/utils/audioRecorder';
import { SENTENCE_CREATION_CONFIG } from '@/constants/sentenceCreation';

interface AudioRecordingState {
  isRecording: boolean;
  isPlaying: boolean;
  recordingTime: number;
  audioUrl: string | null;
  showActionButtons: boolean;
}

interface UseAudioRecordingReturn extends AudioRecordingState {
  audioRecorderRef: React.RefObject<AudioRecorder | null>;
  audioPlayerRef: React.RefObject<HTMLAudioElement | null>;
  audioBlob: Blob | null;
  handleRecordToggle: () => Promise<void>;
  handlePlayPreview: () => Promise<void>;
  handleReRecord: () => void;
  handleSubmit: () => Promise<void>;
  formatTime: (seconds: number) => string;
}

export const useAudioRecording = (
  onSubmit?: (audioBlob: Blob, duration: number) => Promise<void>
): UseAudioRecordingReturn => {
  const [state, setState] = useState<AudioRecordingState>({
    isRecording: false,
    isPlaying: false,
    recordingTime: 0,
    audioUrl: null,
    showActionButtons: false,
  });
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [recordingDuration, setRecordingDuration] = useState<number>(0);

  const audioRecorderRef = useRef<AudioRecorder | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);

  // AudioRecorder 초기화
  useEffect(() => {
    const initializeAudioRecorder = async () => {
      try {
        audioRecorderRef.current = new AudioRecorder();
        await audioRecorderRef.current.initialize();
      } catch (error) {
        console.error('Failed to initialize audio recorder:', error);
        audioRecorderRef.current = new AudioRecorder();
      }
    };

    initializeAudioRecorder();

    return () => {
      if (audioRecorderRef.current) {
        audioRecorderRef.current.cleanup();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // audioUrl cleanup
  useEffect(() => {
    return () => {
      if (state.audioUrl) {
        URL.revokeObjectURL(state.audioUrl);
      }
    };
  }, [state.audioUrl]);

  // 녹음 타이머
  useEffect(() => {
    if (state.isRecording) {
      timerRef.current = window.setInterval(() => {
        setState(prev => ({ ...prev, recordingTime: prev.recordingTime + 1 }));
      }, SENTENCE_CREATION_CONFIG.TIMER.UPDATE_INTERVAL);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (!state.showActionButtons) {
        setState(prev => ({ ...prev, recordingTime: 0 }));
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [state.isRecording, state.showActionButtons]);

  // 오디오 재생 완료 처리
  useEffect(() => {
    const audio = audioPlayerRef.current;
    if (!audio || !state.audioUrl) return;

    const handleEnded = () => {
      setState(prev => ({ ...prev, isPlaying: false }));
    };

    const handlePause = () => {
      setState(prev => ({ ...prev, isPlaying: false }));
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('pause', handlePause);
    };
  }, [state.audioUrl]);

  const handleRecordToggle = useCallback(async () => {
    if (state.isRecording) {
      try {
        if (!audioRecorderRef.current) return;

        const blob = await audioRecorderRef.current.stopRecording();
        const url = URL.createObjectURL(blob);

        setAudioBlob(blob);
        setRecordingDuration(state.recordingTime);

        setState(prev => ({
          ...prev,
          isRecording: false,
          audioUrl: url,
          showActionButtons: true,
        }));
      } catch (error) {
        console.error('Failed to stop recording:', error);
        setState(prev => ({ ...prev, isRecording: false }));
      }
    } else {
      try {
        if (!audioRecorderRef.current) {
          audioRecorderRef.current = new AudioRecorder();
          await audioRecorderRef.current.initialize();
        } else {
          audioRecorderRef.current.resetRecording();
        }

        if (state.audioUrl) {
          URL.revokeObjectURL(state.audioUrl);
        }

        audioRecorderRef.current.startRecording();

        setState(prev => ({
          ...prev,
          isRecording: true,
          audioUrl: null,
          recordingTime: 0,
          showActionButtons: false,
        }));
      } catch (error) {
        console.error('Failed to start recording:', error);
        alert('마이크 권한을 허용해주세요.');
      }
    }
  }, [state.isRecording, state.recordingTime, state.audioUrl]);

  const handlePlayPreview = useCallback(async () => {
    if (!state.audioUrl || !audioPlayerRef.current) return;

    try {
      if (state.isPlaying) {
        audioPlayerRef.current.pause();
        setState(prev => ({ ...prev, isPlaying: false }));
      } else {
        await audioPlayerRef.current.play();
        setState(prev => ({ ...prev, isPlaying: true }));
      }
    } catch (error) {
      console.error('Error playing audio:', error);
      setState(prev => ({ ...prev, isPlaying: false }));
    }
  }, [state.audioUrl, state.isPlaying]);

  const handleReRecord = useCallback(() => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
    }

    if (state.audioUrl) {
      URL.revokeObjectURL(state.audioUrl);
    }

    setAudioBlob(null);
    setRecordingDuration(0);

    setState(prev => ({
      ...prev,
      showActionButtons: false,
      isPlaying: false,
      audioUrl: null,
      recordingTime: 0,
    }));
  }, [state.audioUrl]);

  const handleSubmit = useCallback(async () => {
    if (!audioBlob || !onSubmit) return;

    try {
      await onSubmit(audioBlob, recordingDuration);
    } catch (error) {
      console.error('Failed to submit audio:', error);
      throw error;
    }
  }, [audioBlob, recordingDuration, onSubmit]);

  const formatTime = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  return {
    ...state,
    audioRecorderRef,
    audioPlayerRef,
    audioBlob,
    handleRecordToggle,
    handlePlayPreview,
    handleReRecord,
    handleSubmit,
    formatTime,
  };
};