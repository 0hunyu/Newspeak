import { BaseComponentProps } from '@/types/components';

export interface ButtonProps extends BaseComponentProps {
  variant?: 'primary' | 'secondary' | 'kakao';
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
  disabled?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
}