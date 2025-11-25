export interface AudioVisualizerProps {
  audioUrl?: string;
  stream?: MediaStream;
  audioContext?: AudioContext;
  isRecording?: boolean;
  isPlaying?: boolean;
  audioElement?: HTMLAudioElement;
  width?: number;
  height?: number;
  barCount?: number;
  color?: string;
}