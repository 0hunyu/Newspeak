import { TTSOptions, TTSEvent, TTSQueueItem } from './types';

class TTSService {
  private static instance: TTSService;
  private synth: SpeechSynthesis;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private defaultVoice: SpeechSynthesisVoice | null = null;
  private queue: TTSQueueItem[] = [];
  private isProcessingQueue = false;
  private eventListeners: Map<string, Set<(event: TTSEvent) => void>> = new Map();

  private constructor() {
    this.synth = window.speechSynthesis;
    this.loadDefaultVoice();
  }

  static getInstance(): TTSService {
    if (!TTSService.instance) {
      TTSService.instance = new TTSService();
    }
    return TTSService.instance;
  }

  private loadDefaultVoice(): void {
    const voices = this.getVoices();
    // 영어 음성 우선 선택
    const englishVoice = voices.find(voice => voice.lang === 'en-US');
    if (englishVoice) {
      this.defaultVoice = englishVoice;
    } else if (voices.length > 0) {
      this.defaultVoice = voices[0];
    }
  }

  isSupported(): boolean {
    return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  }

  async speak(text: string, options?: TTSOptions): Promise<void> {
    if (!this.isSupported()) {
      throw new Error('Web Speech API is not supported in this browser');
    }

    return new Promise((resolve, reject) => {
      try {
        // 이전 음성 정지
        this.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        this.currentUtterance = utterance;

        // 옵션 설정
        if (options) {
          if (options.rate !== undefined) utterance.rate = Math.max(0.1, Math.min(10, options.rate));
          if (options.pitch !== undefined) utterance.pitch = Math.max(0, Math.min(2, options.pitch));
          if (options.volume !== undefined) utterance.volume = Math.max(0, Math.min(1, options.volume));
          if (options.lang) utterance.lang = options.lang;
          if (options.voice) utterance.voice = options.voice;
        }

        // 기본 음성 설정
        if (!utterance.voice && this.defaultVoice) {
          utterance.voice = this.defaultVoice;
        }

        // 이벤트 핸들러 설정
        utterance.onstart = () => {
          this.emitEvent({ type: 'start', text });
        };

        utterance.onend = () => {
          this.currentUtterance = null;
          this.emitEvent({ type: 'end', text });
          this.processQueue();
          resolve();
        };

        utterance.onerror = (event) => {
          this.currentUtterance = null;
          const error = new Error(`TTS Error: ${event.error}`);
          this.emitEvent({ type: 'error', error });
          reject(error);
        };

        utterance.onpause = () => {
          this.emitEvent({ type: 'pause', text });
        };

        utterance.onresume = () => {
          this.emitEvent({ type: 'resume', text });
        };

        utterance.onboundary = (event) => {
          this.emitEvent({
            type: 'boundary',
            text,
            charIndex: event.charIndex,
            elapsedTime: event.elapsedTime,
            name: event.name
          });
        };

        // 음성 재생 시작
        this.synth.speak(utterance);

      } catch (error) {
        reject(error);
      }
    });
  }

  pause(): void {
    if (this.synth.speaking && !this.synth.paused) {
      this.synth.pause();
    }
  }

  resume(): void {
    if (this.synth.paused) {
      this.synth.resume();
    }
  }

  cancel(): void {
    this.synth.cancel();
    this.currentUtterance = null;
    this.queue = [];
    this.isProcessingQueue = false;
  }

  getVoices(): SpeechSynthesisVoice[] {
    return this.synth.getVoices();
  }

  setDefaultVoice(voice: SpeechSynthesisVoice): void {
    this.defaultVoice = voice;
  }

  isSpeaking(): boolean {
    return this.synth.speaking;
  }

  isPaused(): boolean {
    return this.synth.paused;
  }

  getCurrentText(): string | null {
    return this.currentUtterance?.text || null;
  }

  // 큐 관리
  addToQueue(text: string, options?: TTSOptions): void {
    const id = `tts-${Date.now()}-${Math.random()}`;
    this.queue.push({ text, options, id });

    if (!this.isProcessingQueue) {
      this.processQueue();
    }
  }

  private async processQueue(): Promise<void> {
    if (this.queue.length === 0 || this.isProcessingQueue || this.isSpeaking()) {
      this.isProcessingQueue = false;
      return;
    }

    this.isProcessingQueue = true;
    const item = this.queue.shift();

    if (item) {
      try {
        await this.speak(item.text, item.options);
      } catch (error) {
        console.error('TTS Queue Error:', error);
      }
    }

    this.isProcessingQueue = false;
  }

  clearQueue(): void {
    this.queue = [];
  }

  getQueueLength(): number {
    return this.queue.length;
  }

  // 이벤트 관리
  addEventListener(eventType: TTSEvent['type'], listener: (event: TTSEvent) => void): void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, new Set());
    }
    this.eventListeners.get(eventType)?.add(listener);
  }

  removeEventListener(eventType: TTSEvent['type'], listener: (event: TTSEvent) => void): void {
    this.eventListeners.get(eventType)?.delete(listener);
  }

  private emitEvent(event: TTSEvent): void {
    const listeners = this.eventListeners.get(event.type);
    if (listeners) {
      listeners.forEach(listener => listener(event));
    }
  }

  // 텍스트 청킹 (긴 텍스트를 문장 단위로 분리)
  async speakWithChunks(text: string, options?: TTSOptions, chunkSize: number = 200): Promise<void> {
    const chunks = this.splitIntoChunks(text, chunkSize);

    for (const chunk of chunks) {
      await this.speak(chunk, options);
      // 각 청크 사이에 짧은 pause
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  }

  private splitIntoChunks(text: string, maxLength: number): string[] {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const chunks: string[] = [];
    let currentChunk = '';

    for (const sentence of sentences) {
      if (currentChunk.length + sentence.length <= maxLength) {
        currentChunk += sentence;
      } else {
        if (currentChunk) chunks.push(currentChunk.trim());
        currentChunk = sentence;
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk.trim());
    }

    return chunks;
  }

  // 언어 감지
  detectLanguage(text: string): 'ko-KR' | 'en-US' {
    // 간단한 언어 감지 로직
    const koreanPattern = /[가-힣]/;
    const hasKorean = koreanPattern.test(text);
    return hasKorean ? 'ko-KR' : 'en-US';
  }

  // 특정 언어의 음성 가져오기
  getVoicesByLanguage(lang: string): SpeechSynthesisVoice[] {
    return this.getVoices().filter(voice => voice.lang.startsWith(lang));
  }
}

export default TTSService.getInstance();