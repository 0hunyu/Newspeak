import { ReactNode } from 'react';

export interface CardDeckProps<T> {
  items: T[];
  renderCard: (item: T, index: number, isCurrentCard: boolean) => ReactNode;
  initialIndex?: number;
  onIndexChange?: (index: number) => void;
  emptyMessage?: string;
  className?: string;
}