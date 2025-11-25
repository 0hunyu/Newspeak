import { useState, useCallback, useRef, useEffect } from 'react';
import { SENTENCE_CREATION_CONFIG } from '@/constants/sentenceCreation';

interface WordReplacementState {
  replaceCounts: Record<number, number>;
  flippingCards: Set<number>;
}

interface UseWordReplacementReturn extends WordReplacementState {
  handleWordReplace: (wordIndex: number, onReplace: (index: number) => void) => void;
  canReplace: (wordIndex: number, hasReplacementWords: boolean) => boolean;
  resetReplacements: () => void;
}

export const useWordReplacement = (): UseWordReplacementReturn => {
  const [state, setState] = useState<WordReplacementState>({
    replaceCounts: {},
    flippingCards: new Set(),
  });

  const timersRef = useRef<Set<number>>(new Set());

  // 컴포넌트 언마운트시 타이머 정리
  useEffect(() => {
    return () => {
      timersRef.current.forEach(timerId => clearTimeout(timerId));
      timersRef.current.clear();
    };
  }, []);

  const canReplace = useCallback((wordIndex: number, hasReplacementWords: boolean): boolean => {
    const currentCount = state.replaceCounts[wordIndex] || 0;
    return currentCount < SENTENCE_CREATION_CONFIG.MAX_REPLACE_COUNT
           && hasReplacementWords
           && !state.flippingCards.has(wordIndex);
  }, [state.replaceCounts, state.flippingCards]);

  const handleWordReplace = useCallback((
    wordIndex: number,
    onReplace: (index: number) => void
  ) => {
    const currentCount = state.replaceCounts[wordIndex] || 0;

    if (currentCount >= SENTENCE_CREATION_CONFIG.MAX_REPLACE_COUNT || state.flippingCards.has(wordIndex)) {
      return;
    }

    // 플립 애니메이션 시작
    setState(prev => ({
      ...prev,
      flippingCards: new Set([...prev.flippingCards, wordIndex]),
    }));

    // 애니메이션 중간에 단어 교체
    const replaceTimer = window.setTimeout(() => {
      onReplace(wordIndex);

      setState(prev => ({
        ...prev,
        replaceCounts: {
          ...prev.replaceCounts,
          [wordIndex]: currentCount + 1,
        },
      }));

      // 플립 애니메이션 완료
      const completeTimer = window.setTimeout(() => {
        setState(prev => {
          const newFlippingCards = new Set(prev.flippingCards);
          newFlippingCards.delete(wordIndex);
          return {
            ...prev,
            flippingCards: newFlippingCards,
          };
        });

        timersRef.current.delete(completeTimer);
      }, SENTENCE_CREATION_CONFIG.ANIMATION.FLIP_DURATION);

      timersRef.current.add(completeTimer);
      timersRef.current.delete(replaceTimer);
    }, SENTENCE_CREATION_CONFIG.ANIMATION.FLIP_DELAY);

    timersRef.current.add(replaceTimer);
  }, [state.replaceCounts, state.flippingCards]);

  const resetReplacements = useCallback(() => {
    // 모든 타이머 정리
    timersRef.current.forEach(timerId => clearTimeout(timerId));
    timersRef.current.clear();

    setState({
      replaceCounts: {},
      flippingCards: new Set(),
    });
  }, []);

  return {
    ...state,
    handleWordReplace,
    canReplace,
    resetReplacements,
  };
};