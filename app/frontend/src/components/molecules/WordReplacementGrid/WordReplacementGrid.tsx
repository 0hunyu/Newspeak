import SentenceWordCard from '@/components/molecules/SentenceWordCard';
import { SENTENCE_CREATION_CONFIG } from '@/constants/sentenceCreation';
import { WordReplacementGridProps } from './WordReplacementGrid.types';
import styles from './WordReplacementGrid.module.scss';

function WordReplacementGrid({
  displayWords,
  flippingCards,
  canReplace,
  hasReplacementWords,
  onWordReplace,
  showFavorite = false,
  favoriteWords,
  onFavoriteToggle,
}: WordReplacementGridProps) {
  return (
    <div className={styles.wordsGrid}>
      {Array.from({ length: SENTENCE_CREATION_CONFIG.WORD_GRID_SIZE }, (_, index) => {
        const word = displayWords[index];
        const canReplaceWord = canReplace(index, hasReplacementWords);

        const wordId = typeof word === 'string' ? word : word?.id || word?.word;
        const isFavorite = favoriteWords ? favoriteWords.has(wordId || '') : false;

        return word ? (
          <SentenceWordCard
            key={index}
            word={word}
            canReplace={canReplaceWord}
            isFlipping={flippingCards.has(index)}
            onReplace={() => onWordReplace(index)}
            showTTS={true}
            ttsLanguage="en-US"
            className={styles.wordCardItem}
            showFavorite={showFavorite}
            isFavorite={isFavorite}
            onFavoriteToggle={onFavoriteToggle}
          />
        ) : (
          <div key={index} className={styles.emptyCard} />
        );
      })}
    </div>
  );
}

export default WordReplacementGrid;