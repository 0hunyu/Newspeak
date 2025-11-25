import { useState, useMemo, useEffect, useCallback } from 'react';
import { useWordbook } from '@/hooks/api/useWordbook';
import { useShadowing } from '@/hooks/api/useShadowing';
import { WordbookQueryParams, WordbookItem, WordAnalysis } from '@/types/api';

export interface Word {
  id: string;
  word: string;
  pronunciation: string;
  meaning: string;
  isFavorite: boolean;
}

interface UseWordbookPageReturn {
  currentIndex: number;
  words: Word[];
  isLoading: boolean;
  error: Error | null;
  totalCount: number | undefined;

  handleIndexChange: (newIndex: number) => void;
  handleFavoriteToggle: (wordId: string, isFavorite: boolean) => Promise<void>;
  handleWordPronunciationSubmit: (wordId: string, audioBlob: Blob) => Promise<WordAnalysis[]>;
  handleWordInputSubmit: (wordId: string, userInput: string) => void;
  handleMeaningInputSubmit: (wordId: string, userInput: string) => void;
}

export const useWordbookPage = (): UseWordbookPageReturn => {
  const [currentPage, setCurrentPage] = useState(0);
  const [allWords, setAllWords] = useState<WordbookItem[]>([]);
  const [hasMorePages, setHasMorePages] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  // API 훅들
  const queryParams: WordbookQueryParams = {
    page: currentPage,
    size: 5,
    sortBy: 'averageScore'
  };

  const { useGetWords, useToggleFavorite } = useWordbook();
  const { data: wordbookData, isLoading, error } = useGetWords(queryParams);
  const { toggleFavorite } = useToggleFavorite();
  const { submitAnswer } = useShadowing();

  // 페이지네이션 데이터 처리
  useEffect(() => {
    if (wordbookData?.data) {
      if (currentPage === 0) {
        setAllWords(wordbookData.data.content);
      } else {
        setAllWords(prev => [...prev, ...wordbookData.data.content]);
      }

      setHasMorePages(!wordbookData.data.last);
    }
  }, [wordbookData, currentPage]);

  // 단어 데이터 변환 및 Map 생성 (성능 최적화)
  const { words, wordsMap } = useMemo(() => {
    const transformedWords: Word[] = allWords.map((item, index) => ({
      id: `${item.word}-${index}`,
      word: item.word,
      pronunciation: item.ipa,
      meaning: item.korean,
      isFavorite: true
    }));

    const map = new Map(transformedWords.map(word => [word.id, word]));

    return { words: transformedWords, wordsMap: map };
  }, [allWords]);

  // 인덱스 변경 및 페이지네이션 처리
  const handleIndexChange = useCallback((newIndex: number) => {
    setCurrentIndex(newIndex);

    const threshold = 2;
    const remainingItems = allWords.length - newIndex - 1;

    if (remainingItems <= threshold && hasMorePages && !isLoading) {
      setCurrentPage(prev => prev + 1);
    }
  }, [allWords.length, hasMorePages, isLoading]);

  // 즐겨찾기 토글 (개선된 에러 핸들링)
  const handleFavoriteToggle = useCallback(async (wordId: string, isFavorite: boolean) => {
    try {
      const word = wordsMap.get(wordId);
      if (!word) {
        throw new Error(`Word not found: ${wordId}`);
      }

      toggleFavorite(word.word, isFavorite);

      // 즐겨찾기 해제 시 (단어장에서 삭제) 로컬 상태에서도 제거
      if (isFavorite) {
        setAllWords(prev => prev.filter(w => w.word !== word.word));
        // 현재 인덱스가 삭제된 항목 이후에 있다면 조정
        setCurrentIndex(prev => {
          const wordIndex = allWords.findIndex(w => w.word === word.word);
          if (prev > wordIndex) {
            return Math.max(0, prev - 1);
          }
          return prev;
        });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Failed to toggle favorite:', errorMessage);
      throw error; // 상위 컴포넌트에서 에러 처리할 수 있도록
    }
  }, [wordsMap, toggleFavorite, allWords]);

  // 발음 분석 제출 (개선된 에러 핸들링 및 optional chaining)
  const handleWordPronunciationSubmit = useCallback(async (wordId: string, audioBlob: Blob): Promise<WordAnalysis[]> => {
    try {
      const word = wordsMap.get(wordId);
      if (!word) {
        throw new Error(`Word not found: ${wordId}`);
      }

      const result = await submitAnswer(audioBlob, word.word);

      // Optional chaining과 nullish coalescing 사용
      return result?.jsonData?.word_analysis ?? [];
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Failed to analyze pronunciation:', errorMessage);
      throw error;
    }
  }, [wordsMap, submitAnswer]);

  // 단어 입력 처리
  const handleWordInputSubmit = useCallback((wordId: string, _userInput: string) => {
    try {
      const word = wordsMap.get(wordId);
      if (!word) {
        throw new Error(`Word not found: ${wordId}`);
      }

      // 정답 확인 로직은 WordbookCard에서 처리
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Failed to submit word input:', errorMessage);
    }
  }, [wordsMap]);

  // 뜻 입력 처리
  const handleMeaningInputSubmit = useCallback((wordId: string, _userInput: string) => {
    try {
      const word = wordsMap.get(wordId);
      if (!word) {
        throw new Error(`Word not found: ${wordId}`);
      }

      // 정답 확인 로직은 WordbookCard에서 처리
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Failed to submit meaning input:', errorMessage);
    }
  }, [wordsMap]);

  return {
    currentIndex,
    words,
    isLoading: isLoading && currentPage === 0 && allWords.length === 0,
    error,
    totalCount: wordbookData?.data?.totalElements,

    handleIndexChange,
    handleFavoriteToggle,
    handleWordPronunciationSubmit,
    handleWordInputSubmit,
    handleMeaningInputSubmit,
  };
};