import { AudioRecorder } from '@/utils/audioRecorder';

export interface AudioRecordingSectionProps {
  isRecording: boolean;
  isPlaying: boolean;
  showActionButtons: boolean;
  recordingTime: number;
  audioUrl: string | null;
  audioRecorder: AudioRecorder | null;
  audioPlayerRef: React.RefObject<HTMLAudioElement | null>;
  formatTime: (seconds: number) => string;
  onRecordToggle: () => Promise<void>;
  onPlayPreview: () => Promise<void>;
  onReRecord: () => void;
  onSubmit: () => Promise<void>;
  isSubmitting: boolean;
  noTitle?: boolean;
}