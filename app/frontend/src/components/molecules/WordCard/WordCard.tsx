import Card from '@/components/atoms/Card';
import { WordCardProps } from './WordCard.types';
import styles from './WordCard.module.scss';

function WordCard({
  word,
  isSelected = false,
  onClick,
  size = 'medium'
}: WordCardProps) {
  return (
    <Card
      variant={isSelected ? 'selected' : 'glass'}
      className={[styles.wordCard, styles[size]].join(' ')}
      onClick={onClick}
    >
      <div className={styles.content}>
        <span className={styles.wordText}>
          {word}
        </span>
      </div>
    </Card>
  );
}

export default WordCard;