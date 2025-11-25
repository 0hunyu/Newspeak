import { motion, AnimatePresence } from 'framer-motion';
import Card from '@/components/atoms/Card';
import Text from '@/components/atoms/Text';
import TTSButton from '@/components/atoms/TTSButton';
import RefreshIcon from '@/components/atoms/RefreshIcon';
import FavoriteIcon from '@/components/atoms/FavoriteIcon';
import { SentenceWordCardProps } from './SentenceWordCard.types';
import {
  cardVariants,
  contentVariants,
  itemVariants,
  refreshButtonVariants,
  favoriteButtonVariants
} from './SentenceWordCard.animations';
import styles from './SentenceWordCard.module.scss';

function SentenceWordCard({
  word,
  canReplace = false,
  isFlipping = false,
  onReplace,
  showTTS = true,
  ttsLanguage = 'en-US',
  className,
  showFavorite = false,
  isFavorite = false,
  onFavoriteToggle
}: SentenceWordCardProps) {
  const handleReplaceClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onReplace && canReplace && !isFlipping) {
      onReplace();
    }
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onFavoriteToggle) {
      const wordId = typeof word === 'string' ? word : word.id || word.word;
      onFavoriteToggle(wordId, isFavorite);
    }
  };

  const displayWord = typeof word === 'string' ? word : word.word;
  const pronunciation = typeof word === 'object' ? word.pronunciation : undefined;
  const meaning = typeof word === 'object' ? word.meaning : undefined;
  const isUsed = typeof word === 'object' && 'isUsed' in word ? word.isUsed : true;

  return (
    <motion.div
      className={`${styles.cardWrapper} ${!isUsed ? styles.unused : ''} ${className || ''}`}
      style={{ perspective: 1000 }}
      initial="idle"
      animate="idle"
      whileHover="hover"
      variants={cardVariants}
    >
      <Card variant="glass" className={styles.card}>
        {showFavorite && (
          <motion.button
            className={styles.favoriteButton}
            onClick={handleFavoriteClick}
            aria-label={isFavorite ? "즐겨찾기 해제" : "즐겨찾기 추가"}
            title={isFavorite ? "즐겨찾기 해제" : "즐겨찾기 추가"}
            variants={favoriteButtonVariants}
            initial="idle"
            whileHover="hover"
            whileTap="tap"
          >
            <FavoriteIcon size={16} filled={isFavorite} />
          </motion.button>
        )}
        {canReplace && (
          <motion.button
            className={styles.refreshButton}
            onClick={handleReplaceClick}
            disabled={isFlipping}
            aria-label="단어 교체"
            title="단어 교체"
            variants={refreshButtonVariants}
            initial="idle"
            whileHover={!isFlipping ? "hover" : "idle"}
            whileTap={!isFlipping ? "tap" : "idle"}
          >
            <RefreshIcon size={14} />
          </motion.button>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={displayWord}
            className={styles.wordContent}
            variants={contentVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
          >
            <motion.div variants={itemVariants}>
              <Text size="base" weight="semibold" align="center" className={styles.wordText}>
                {displayWord}
              </Text>
            </motion.div>
            <motion.div className={styles.wordRow} variants={itemVariants}>
              {showTTS && (
                <div
                  className={styles.ttsButtonWrapper}
                  onClick={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                >
                  <TTSButton
                    text={displayWord}
                    size="small"
                    variant="icon"
                    language={ttsLanguage}
                    className={styles.ttsButton}
                  />
                </div>
              )}
              {pronunciation && (
                <Text size="sm" weight="medium" align="center" className={styles.pronunciation}>
                  [{pronunciation}]
                </Text>
              )}
            </motion.div>
            {meaning && (
              <motion.div variants={itemVariants}>
                <Text size="sm" weight="medium" align="center" className={styles.meaning}>
                  {meaning}
                </Text>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </Card>
    </motion.div>
  );
}

export default SentenceWordCard;