interface WordItem {
  word: string;
  id?: string;
  metadata?: Record<string, unknown>;
}

export interface WordReplacementGridProps {
  displayWords: (string | WordItem)[];
  replaceCounts: Record<number, number>;
  flippingCards: Set<number>;
  canReplace: (wordIndex: number, hasReplacementWords: boolean) => boolean;
  hasReplacementWords: boolean;
  onWordReplace: (wordIndex: number) => void;
  showFavorite?: boolean;
  favoriteWords?: Set<string>;
  onFavoriteToggle?: (wordId: string, isFavorite: boolean) => void;
}