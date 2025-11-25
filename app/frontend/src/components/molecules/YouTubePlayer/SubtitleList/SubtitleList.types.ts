export interface Subtitle {
  text: string;
  start: number;
  duration: number;
}

export interface SubtitleListProps {
  subtitles: Subtitle[] | [];
  currentTime: number;
  onSubtitleClick: (idx: number) => void;
  onIndexChange?: (idx: number) => void;
  loading?: boolean;
  error?: string;
}