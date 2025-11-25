export interface TTSOptions {
  rate?: number;      // 0.1 ~ 10 (기본: 1)
  pitch?: number;     // 0 ~ 2 (기본: 1)
  volume?: number;    // 0 ~ 1 (기본: 1)
  voice?: SpeechSynthesisVoice;
  lang?: string;      // 'ko-KR', 'en-US' 등
}

export interface TTSSettings {
  rate: number;
  pitch: number;
  volume: number;
  voice: string | null;
  autoPlay: boolean;
  language: 'ko-KR' | 'en-US';
}

export interface TTSQueueItem {
  text: string;
  options?: TTSOptions;
  id: string;
}

export type TTSEventType = 'start' | 'end' | 'pause' | 'resume' | 'error' | 'boundary' | 'mark';

export interface TTSEvent {
  type: TTSEventType;
  text?: string;
  charIndex?: number;
  elapsedTime?: number;
  name?: string;
  error?: Error;
}