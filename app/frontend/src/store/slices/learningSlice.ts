import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { LearningState } from '@/types/store';
import { Category, LearningWord, LearningSession } from '@/types';
import { GradingResult } from '@/types/api';
import { SessionStorageUtil } from '@/utils/sessionStorage';

const initialState: LearningState = {
  categories: [],
  keywords: [],
  keywordsWithCount: [],
  learningWords: [],

  currentSession: {
    selectedCategory: null,
    selectedKeyword: null,
    difficulty: null,
    wordCount: null,
    wordCards: []
  },

  recording: {
    isRecording: false,
    duration: 0,
    waveformData: []
  },

  gradingResult: null as GradingResult | null,

  isLoading: false,
  isSubmitting: false,
  error: null,

  isLearningInProgress: false
};

const learningSlice = createSlice({
  name: 'learning',
  initialState,
  reducers: {
    // 1단계: 카테고리 조회
    fetchCategoriesStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchCategoriesSuccess: (state, action: PayloadAction<Category[]>) => {
      state.categories = action.payload;
      state.isLoading = false;
    },
    fetchCategoriesFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 2단계: 키워드 조회
    fetchKeywordsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchKeywordsSuccess: (state, action: PayloadAction<string[]>) => {
      state.keywords = action.payload;
      state.isLoading = false;
    },
    fetchKeywordsWithCountSuccess: (state, action: PayloadAction<{ keyword: string; count: number }[]>) => {
      state.keywordsWithCount = action.payload;
      state.keywords = action.payload.map(item => item.keyword);
      state.isLoading = false;
    },
    fetchKeywordsFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 3단계: 학습 단어 조회
    fetchLearningWordsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchLearningWordsSuccess: (state, action: PayloadAction<LearningWord[]>) => {
      state.learningWords = action.payload;
      
      // 받은 단어 리스트를 절반으로 나누어 카드 생성
      const totalWords = action.payload.length;
      const halfCount = Math.floor(totalWords / 2);
      
      const wordCards = [];
      for (let i = 0; i < halfCount; i++) {
        wordCards.push({
          currentWord: action.payload[i],
          replacementWord: action.payload[i + halfCount] || null,
          hasBeenReplaced: false
        });
      }
      
      state.currentSession.wordCards = wordCards;
      state.isLoading = false;
      
      // 세션스토리지에 저장
      SessionStorageUtil.saveLearningSession(state.currentSession);
    },
    fetchLearningWordsFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 4단계: 답변 제출
    submitAnswerStart: (state) => {
      state.isSubmitting = true;
      state.error = null;
    },
    submitAnswerSuccess: (state, action: PayloadAction<GradingResult>) => {
      state.gradingResult = action.payload;
      state.isSubmitting = false;
    },
    submitAnswerFailure: (state, action: PayloadAction<string>) => {
      state.isSubmitting = false;
      state.error = action.payload;
    },
    
    // 세션 관리
    selectCategory: (state, action: PayloadAction<Category>) => {
      state.currentSession.selectedCategory = action.payload;
      // 카테고리가 변경되면 키워드 관련 상태 초기화
      state.keywords = [];
      state.currentSession.selectedKeyword = null;
    },
    selectKeyword: (state, action: PayloadAction<string | null>) => {
      state.currentSession.selectedKeyword = action.payload;
    },
    setDifficulty: (state, action: PayloadAction<{ difficulty: 'low' | 'medium' | 'high'; wordCount: number }>) => {
      state.currentSession.difficulty = action.payload.difficulty;
      state.currentSession.wordCount = action.payload.wordCount;
    },
    
    // 단어 교체 관리
    replaceWord: (state, action: PayloadAction<{ cardIndex: number }>) => {
      const { cardIndex } = action.payload;
      
      const card = state.currentSession.wordCards[cardIndex];
      if (card && !card.hasBeenReplaced && card.replacementWord) {
        // 현재 단어와 교체용 단어를 바꿈
        card.currentWord = card.replacementWord;
        card.replacementWord = null;
        card.hasBeenReplaced = true;
        
        // 세션스토리지에 저장
        SessionStorageUtil.saveLearningSession(state.currentSession);
      }
    },

    // 세션스토리지에서 학습 세션 복원
    restoreLearningSession: (state, action: PayloadAction<LearningSession>) => {
      if (action.payload) {
        state.currentSession = { ...state.currentSession, ...action.payload };
      }
    },
    
    // 녹음 관리
    startRecording: (state) => {
      state.recording.isRecording = true;
      state.recording.duration = 0;
    },
    stopRecording: (state, action: PayloadAction<{ duration: number }>) => {
      state.recording.isRecording = false;
      state.recording.duration = action.payload.duration;
    },
    updateWaveform: (state, action: PayloadAction<number[]>) => {
      state.recording.waveformData = action.payload;
    },
    
    
    // 학습 진행 상태 관리
    setLearningInProgress: (state, action: PayloadAction<boolean>) => {
      state.isLearningInProgress = action.payload;
    },
    
    // 초기화
    resetLearning: () => initialState
  }
});

export const {
  fetchCategoriesStart,
  fetchCategoriesSuccess,
  fetchCategoriesFailure,
  fetchKeywordsStart,
  fetchKeywordsSuccess,
  fetchKeywordsWithCountSuccess,
  fetchKeywordsFailure,
  fetchLearningWordsStart,
  fetchLearningWordsSuccess,
  fetchLearningWordsFailure,
  submitAnswerStart,
  submitAnswerSuccess,
  submitAnswerFailure,
  selectCategory,
  selectKeyword,
  setDifficulty,
  replaceWord,
  restoreLearningSession,
  startRecording,
  stopRecording,
  updateWaveform,
  setLearningInProgress,
  resetLearning
} = learningSlice.actions;

export default learningSlice.reducer;