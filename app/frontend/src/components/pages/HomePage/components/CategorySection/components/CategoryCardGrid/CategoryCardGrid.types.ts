import { MotionValue } from 'framer-motion';
import { Category } from '@/components/pages/HomePage/data/homePageData';

export interface CategoryCardGridProps {
  categories: Category[];
  deckProgress: MotionValue<number>;
  isInView: boolean;
}

export interface FanPosition {
  x: number;
  y: number;
  rotate: number;
}

export interface TransformParams {
  startX: number;
  endX: number;
  startY: number;
  endY: number;
  rotate: number;
}

export interface CardTransforms {
  deckX: MotionValue<number>;
  deckY: MotionValue<number>;
  deckRotate: MotionValue<number>;
}