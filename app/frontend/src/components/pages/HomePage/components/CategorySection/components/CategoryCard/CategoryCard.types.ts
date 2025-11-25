import { MotionValue } from 'framer-motion';
import { Category } from '@/components/pages/HomePage/data/homePageData';

export interface CategoryCardProps {
  category: Category;
  index: number;
  transforms: {
    deckX: MotionValue<number>;
    deckY: MotionValue<number>;
    deckRotate: MotionValue<number>;
  };
  finalPosition: {
    x: number;
    y: number;
    rotate: number;
  };
  isInView: boolean;
  totalCards: number;
  onHover?: (index: number) => void;
  onClick?: (category: Category) => void;
}