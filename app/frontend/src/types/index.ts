export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

export interface Category {
  code: string;
  name: string;
}

export interface Keyword {
  id: string;
  name: string;
  category: string;
}

export interface LearningWord {
  id: string;
  word: string;
  pronunciation: string;
  meaning: string;
}

export type Difficulty = 'low' | 'medium' | 'high';

export interface WordCard {
  currentWord: LearningWord;
  replacementWord: LearningWord | null;
  hasBeenReplaced: boolean;
}

export interface LearningSession {
  selectedCategory: Category | null;
  selectedKeyword: string | null;
  difficulty: Difficulty | null;
  wordCount: number | null;
  wordCards: WordCard[];
}

export interface RecordingState {
  isRecording: boolean;
  duration: number;
  waveformData: number[];
}


export interface User {
  name: string;
  email: string;
  profileImage?: string;
  rating?: number;
}

// 백엔드 로그인 API 응답 타입
export interface LoginApiResponse {
  user: {
    id: string | null;
    email: string;
    nickname: string;
    profileImageUrl: string;
    rating: number;
    createdAt: string | null;
    updatedAt: string | null;
  };
}