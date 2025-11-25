export interface SubtitleItemProps {
  ref: any;
  text: string;
  startTime: number;
  endTime: number;
  isActive?: boolean;
  onClick: (idx: number) => void;
  idx: number;
}