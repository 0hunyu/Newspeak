import { useCallback } from 'react';
import WordbookCard from '@/components/molecules/WordbookCard';
import CardDeck from '@/components/organisms/CardDeck';
import { WordbookSwiperProps } from './WordbookSwiper.types';
import type { Word } from '@/hooks/business/useWordbookPage';
import styles from './WordbookSwiper.module.scss';

function WordbookSwiper({
  words,
  learningMode,
  totalCount: _totalCount,
  initialIndex = 0,
  onFavoriteToggle,
  onWordPronunciationSubmit,
  onWordInputSubmit,
  onMeaningInputSubmit,
  onIndexChange,
  className
}: WordbookSwiperProps) {
  const handleFavoriteToggle = useCallback(async (wordId: string, isFavorite: boolean) => {
    if (onFavoriteToggle) {
      await onFavoriteToggle(wordId, isFavorite);
    }
  }, [onFavoriteToggle]);

  const renderCard = useCallback((word: Word, _index: number, isCurrentCard: boolean) => (
    <WordbookCard
      word={word}
      learningMode={learningMode}
      isCurrentCard={isCurrentCard}
      onFavoriteToggle={handleFavoriteToggle}
      onWordPronunciationSubmit={onWordPronunciationSubmit}
      onWordInputSubmit={onWordInputSubmit}
      onMeaningInputSubmit={onMeaningInputSubmit}
    />
  ), [learningMode, handleFavoriteToggle, onWordPronunciationSubmit, onWordInputSubmit, onMeaningInputSubmit]);

  return (
    <CardDeck
      items={words}
      renderCard={renderCard}
      initialIndex={initialIndex}
      onIndexChange={onIndexChange}
      emptyMessage="즐겨찾기한 단어가 없습니다."
      className={`${styles.swiperContainer} ${className || ''}`}
    />
  );
}

export default WordbookSwiper;