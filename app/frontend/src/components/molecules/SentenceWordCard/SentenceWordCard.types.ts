interface WordItem {
  word: string;
  id?: string;
  pronunciation?: string;
  meaning?: string;
  metadata?: Record<string, unknown>;
}

export interface SentenceWordCardProps {
  word: string | WordItem;
  canReplace?: boolean;
  isFlipping?: boolean;
  onReplace?: () => void;
  showTTS?: boolean;
  ttsLanguage?: 'ko-KR' | 'en-US' | 'auto';
  className?: string;
  showFavorite?: boolean;
  isFavorite?: boolean;
  onFavoriteToggle?: (wordId: string, isFavorite: boolean) => void;
}