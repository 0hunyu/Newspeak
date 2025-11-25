import { useDispatch, useSelector } from 'react-redux';
import { useCallback } from 'react';
import { learningApi } from '@services/api/learn/learningApi';
import {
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
  resetLearning
} from '@store/slices/learningSlice';
import { SessionStorageUtil } from '@/utils/sessionStorage';
import { AppDispatch, AppRootState } from '@store/store';
import { Category, LearningWord } from '@/types';
import { GetLearningWordsParams, ApiError, GradingResult, LearningWordsApiResponse, KeywordsApiResponse } from '@/types/api';

// API Response Interfaces
interface CategoriesResponse {
  categories?: Category[];
}

interface KeywordsResponse {
  keywords?: string[];
}


// Type Guards
const isError = (error: unknown): error is Error => {
  return error instanceof Error;
};

const isApiError = (error: unknown): error is ApiError => {
  return typeof error === 'object' && error !== null && 'message' in error;
};

const extractErrorMessage = (error: unknown): string => {
  if (isApiError(error)) {
    return error.message;
  }
  if (isError(error)) {
    return error.message;
  }
  return '알 수 없는 오류가 발생했습니다.';
};

export const useLearning = () => {
  const dispatch = useDispatch<AppDispatch>();
  const state = useSelector((state: AppRootState) => state.learning);

  // 1단계: 카테고리 조회
  const fetchCategories = useCallback(async (): Promise<void> => {
    try {
      dispatch(fetchCategoriesStart());
      const response = await learningApi.getCategories();
      
      if (response.data) {
        const responseData = response.data as Category[] | CategoriesResponse;
        const categoriesArray = Array.isArray(responseData) ? responseData : responseData.categories || [];
        dispatch(fetchCategoriesSuccess(categoriesArray));
      } else {
        throw new Error(response.message || '카테고리 조회 실패');
      }
    } catch (error: unknown) {
      dispatch(fetchCategoriesFailure(extractErrorMessage(error) || '카테고리를 불러올 수 없습니다.'));
    }
  }, [dispatch]);

  // 2단계: 키워드 조회
  const fetchKeywords = useCallback(async (category: Category): Promise<void> => {
    try {
      dispatch(fetchKeywordsStart());
      const response = await learningApi.getKeywords({ newsCategory: category.code });

      if (response.data) {
        const responseData = response.data as KeywordsApiResponse | KeywordsResponse;
        // 새로운 API 구조에서는 keywords 배열에서 keyword 속성만 추출
        let keywordsArray: string[] = [];

        if ('keywords' in responseData && Array.isArray(responseData.keywords)) {
          if (responseData.keywords.length > 0 && typeof responseData.keywords[0] === 'object' && 'keyword' in responseData.keywords[0]) {
            // 새로운 구조: { keyword: string, count: number }[]
            const keywordsWithCount = (responseData as KeywordsApiResponse).keywords;
            keywordsArray = keywordsWithCount.map(item => item.keyword);
            dispatch(fetchKeywordsWithCountSuccess(keywordsWithCount));
            return; // fetchKeywordsWithCountSuccess가 keywords도 업데이트하므로 early return
          } else {
            // 기존 구조: string[]
            keywordsArray = responseData.keywords as string[];
          }
        }

        dispatch(fetchKeywordsSuccess(keywordsArray));
      } else {
        throw new Error(response.message || '키워드 조회 실패');
      }
    } catch (error: unknown) {
      dispatch(fetchKeywordsFailure(extractErrorMessage(error)));
    }
  }, [dispatch]);

  // 3단계: 학습 단어 조회
  const fetchLearningWords = useCallback(async (params: GetLearningWordsParams): Promise<void> => {
    try {
      dispatch(fetchLearningWordsStart());
      const response = await learningApi.getLearningWords(params);

      if (response.data) {
        const responseData = response.data as LearningWordsApiResponse;

        // LearningWordApiItem[]을 LearningWord[]로 변환
        const wordsArray: LearningWord[] = responseData.keywords.map((item, index) => ({
          id: `word_${index}_${item.word}`,
          word: item.word,
          pronunciation: item.ipa,
          meaning: item.korean
        }));

        dispatch(fetchLearningWordsSuccess(wordsArray));
      } else {
        throw new Error(response.message || '학습 단어 조회 실패');
      }
    } catch (error: unknown) {
      dispatch(fetchLearningWordsFailure(extractErrorMessage(error)));
    }
  }, [dispatch]);

  // 4단계: 답변 제출
  const submitAnswer = useCallback(async (audioBlob: Blob): Promise<void> => {
    try {
      dispatch(submitAnswerStart());

      if (!audioBlob) {
        throw new Error('녹음 데이터가 없습니다.');
      }

      const formData = new FormData();
      const audioFile = new File(
        [audioBlob],
        'answer.wav',
        { type: 'audio/wav' }
      );

      formData.append('speechAnswer', audioFile);
      formData.append('newsCategory', state.currentSession.selectedCategory?.code || '');
      formData.append('level', state.currentSession.difficulty || '');
      formData.append('keyword', state.currentSession.selectedKeyword || '');

      const displayWords = state.currentSession.wordCards.map(card => card.currentWord.word);
      displayWords.forEach(word => formData.append('words', word));

      const response = await learningApi.submitAnswer(formData);

      if (response.data && response.data.jsonData) {
        const gradingResult = {
          ...response.data.jsonData,
          referenceAnswer: response.data.referenceAnswer
        };
        dispatch(submitAnswerSuccess(gradingResult as GradingResult));
      } else {
        throw new Error(response.message || '답변 제출 실패');
      }
    } catch (error: unknown) {
      dispatch(submitAnswerFailure(extractErrorMessage(error)));
      throw error;
    }
  }, [dispatch, state.currentSession]);

  const handleSelectCategory = (category: Category): void => {
    dispatch(selectCategory(category));
  };

  const handleSelectKeyword = (keyword: string | null): void => {
    dispatch(selectKeyword(keyword));
  };

  const handleSetDifficulty = (difficulty: 'low' | 'medium' | 'high', wordCount: number): void => {
    dispatch(setDifficulty({ difficulty, wordCount }));
  };


  const handleStartRecording = (): void => {
    dispatch(startRecording());
  };

  const handleStopRecording = (duration: number): void => {
    dispatch(stopRecording({ duration }));
  };

  const handleUpdateWaveform = (waveformData: number[]): void => {
    dispatch(updateWaveform(waveformData));
  };


  const handleResetLearning = (): void => {
    dispatch(resetLearning());
  };


  const handleReplaceWord = (cardIndex: number): void => {
    dispatch(replaceWord({ cardIndex }));
  };

  // 세션스토리지에서 학습 세션 복원
  const restoreSession = useCallback((): void => {
    const savedSession = SessionStorageUtil.loadLearningSession();
    if (savedSession) {
      dispatch(restoreLearningSession(savedSession));
    }
  }, [dispatch]);

  return {
    // 상태
    ...state,
    
    // API 호출 함수
    fetchCategories,
    fetchKeywords,
    fetchLearningWords,
    submitAnswer,
    
    // 액션 디스패처
    selectCategory: handleSelectCategory,
    selectKeyword: handleSelectKeyword,
    setDifficulty: handleSetDifficulty,
    replaceWord: handleReplaceWord,
    startRecording: handleStartRecording,
    stopRecording: handleStopRecording,
    updateWaveform: handleUpdateWaveform,
    resetLearning: handleResetLearning,
    
    // 세션 복원
    restoreSession
  };
};