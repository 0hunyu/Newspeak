import type { Word } from '@/hooks/business/useWordbookPage';
import type { WordAnalysis } from '@/types/api';
import type { MenuOption } from '@/components/pages/WordbookPage/components/HeaderMenu';

export interface WordbookSwiperProps {
  words: Word[];
  learningMode: MenuOption;
  totalCount?: number;
  initialIndex?: number;
  onFavoriteToggle?: (wordId: string, isFavorite: boolean) => Promise<void>;
  onWordPronunciationSubmit?: (wordId: string, audioBlob: Blob) => Promise<WordAnalysis[]>;
  onWordInputSubmit?: (wordId: string, userInput: string) => void;
  onMeaningInputSubmit?: (wordId: string, userInput: string) => void;
  onIndexChange?: (currentIndex: number) => void;
  className?: string;
}