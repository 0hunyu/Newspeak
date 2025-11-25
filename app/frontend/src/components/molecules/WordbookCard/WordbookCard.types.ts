import type { WordAnalysis } from '@/types/api';
import type { Word } from '@/hooks/business/useWordbookPage';
import type { MenuOption } from '@/components/pages/WordbookPage/components/HeaderMenu';

export interface WordbookCardProps {
  word: Word;
  learningMode: MenuOption;
  isCurrentCard?: boolean;

  onFavoriteToggle?: (wordId: string, isFavorite: boolean) => void;
  onWordPronunciationSubmit?: (wordId: string, audioBlob: Blob) => Promise<WordAnalysis[]>;
  onWordInputSubmit?: (wordId: string, userInput: string) => void;
  onMeaningInputSubmit?: (wordId: string, userInput: string) => void;

  className?: string;
}

export type { WordAnalysis, Word, MenuOption };