export interface AudioControlButtonProps {
  mode: 'record' | 'play';
  isActive?: boolean;
  size?: 'small' | 'medium' | 'large';
  onToggle?: () => void;
  disabled?: boolean;
}