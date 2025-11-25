export interface CategoryCardProps {
  code: string;
  name: string;
  isSelected?: boolean;
  onClick?: () => void;
}