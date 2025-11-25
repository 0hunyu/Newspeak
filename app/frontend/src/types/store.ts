import { LearningSession, RecordingState, Category, LearningWord, User } from './index';
import { GradingResult } from './api';
import { TTSSettings } from '@/services/tts';

// User State
export interface UserState {
  currentUser: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Learning State
export interface LearningState {
  categories: Category[];
  keywords: string[];
  keywordsWithCount: { keyword: string; count: number }[];
  learningWords: LearningWord[];
  currentSession: LearningSession;
  recording: RecordingState;
  gradingResult: GradingResult | null;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  isLearningInProgress: boolean;
}

export interface TTSState {
  isSupported: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  currentText: string | null;
  settings: TTSSettings;
  queue: string[];
  availableVoices: SpeechSynthesisVoice[];
  selectedVoiceIndex: number | null;
  error: string | null;
}

export interface RootState {
  user: UserState;
  learning: LearningState;
  tts: TTSState;
}