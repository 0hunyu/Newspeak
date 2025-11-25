import { BaseComponentProps } from '@/types/components';

export interface CardProps extends BaseComponentProps {
  variant?: 'default' | 'glass' | 'selected';
  padding?: 'none' | 'small' | 'medium' | 'large';
  onClick?: () => void;
}