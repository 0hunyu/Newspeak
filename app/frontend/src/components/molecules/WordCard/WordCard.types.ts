export interface WordCardProps {
  word: string;
  isSelected?: boolean;
  onClick?: () => void;
  size?: 'small' | 'medium' | 'large';
  enableTTS?: boolean;
}