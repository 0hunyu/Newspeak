export interface YouTubePlayerViewProps {
  videoId: string;
  onReady?: (event: any) => void;
  onStateChange?: (event: any) => void;
  onCurrentTimeChange?: (currentTime: number) => void;
  seekToTime?: number;
  loopEndTime?: number;
  shouldPause?: boolean;
  onPauseComplete?: () => void;
  height?: string;
  width?: string;
}