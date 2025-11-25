export interface TTSButtonProps {
  text: string;
  size?: 'small' | 'medium' | 'large';
  variant?: 'icon' | 'text' | 'both';
  autoPlay?: boolean;
  language?: 'ko-KR' | 'en-US' | 'auto';
  className?: string;
  disabled?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  label?: string;
}