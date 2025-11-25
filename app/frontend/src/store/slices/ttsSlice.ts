import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { ttsService, TTSSettings, TTSOptions } from '@/services/tts';
import { TTSState } from '@/types/store';

const initialState: TTSState = {
  isSupported: false,
  isSpeaking: false,
  isPaused: false,
  currentText: null,
  settings: {
    rate: 0.8,
    pitch: 1,
    volume: 1,
    voice: null,
    autoPlay: false,
    language: 'en-US'
  },
  queue: [],
  availableVoices: [],
  selectedVoiceIndex: null,
  error: null
};

// Async thunks
export const initializeTTS = createAsyncThunk(
  'tts/initialize',
  async () => {
    const isSupported = ttsService.isSupported();

    if (!isSupported) {
      throw new Error('Web Speech API is not supported');
    }

    // 음성 목록 로드 (비동기적으로 로드될 수 있음)
    return new Promise<SpeechSynthesisVoice[]>((resolve) => {
      let attempts = 0;
      const maxAttempts = 50; // 5초 최대 대기
      let timeoutId: number | null = null;
      let isResolved = false;

      const cleanup = () => {
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
        speechSynthesis.onvoiceschanged = null;
      };

      const resolveWithCleanup = (voices: SpeechSynthesisVoice[]) => {
        if (!isResolved) {
          isResolved = true;
          cleanup();
          resolve(voices);
        }
      };

      const loadVoices = () => {
        attempts++;
        const voices = ttsService.getVoices();

        if (voices.length > 0) {
          resolveWithCleanup(voices);
        } else if (attempts >= maxAttempts) {
          resolveWithCleanup([]); // 빈 배열로 해결하여 초기화는 성공시킴
        } else {
          // 음성 목록이 아직 로드되지 않은 경우 대기
          timeoutId = window.setTimeout(loadVoices, 100);
        }
      };

      // Chrome에서는 voiceschanged 이벤트 사용
      if ('onvoiceschanged' in speechSynthesis) {
        speechSynthesis.onvoiceschanged = () => {
          const voices = ttsService.getVoices();
          resolveWithCleanup(voices);
        };
        // 이벤트 리스너와 함께 폴링도 시작
        timeoutId = window.setTimeout(loadVoices, 100);
      } else {
        loadVoices();
      }
    });
  }
);

export const speakText = createAsyncThunk(
  'tts/speak',
  async ({ text, options }: { text: string; options?: TTSOptions }) => {
    await ttsService.speak(text, options);
    return text;
  }
);

export const speakWithChunks = createAsyncThunk(
  'tts/speakWithChunks',
  async ({ text, chunkSize = 200 }: { text: string; chunkSize?: number }) => {
    await ttsService.speakWithChunks(text, undefined, chunkSize);
    return text;
  }
);

const ttsSlice = createSlice({
  name: 'tts',
  initialState,
  reducers: {
    setIsSpeaking: (state, action: PayloadAction<boolean>) => {
      state.isSpeaking = action.payload;
    },
    setIsPaused: (state, action: PayloadAction<boolean>) => {
      state.isPaused = action.payload;
    },
    pauseSpeech: (state) => {
      ttsService.pause();
      state.isPaused = true;
    },
    resumeSpeech: (state) => {
      ttsService.resume();
      state.isPaused = false;
    },
    cancelSpeech: (state) => {
      ttsService.cancel();
      state.isSpeaking = false;
      state.isPaused = false;
      state.currentText = null;
      state.queue = [];
    },
    updateSettings: (state, action: PayloadAction<Partial<TTSSettings>>) => {
      state.settings = { ...state.settings, ...action.payload };
    },
    setRate: (state, action: PayloadAction<number>) => {
      state.settings.rate = action.payload;
    },
    setPitch: (state, action: PayloadAction<number>) => {
      state.settings.pitch = action.payload;
    },
    setVolume: (state, action: PayloadAction<number>) => {
      state.settings.volume = action.payload;
    },
    setLanguage: (state, action: PayloadAction<'ko-KR' | 'en-US'>) => {
      state.settings.language = action.payload;
    },
    setAutoPlay: (state, action: PayloadAction<boolean>) => {
      state.settings.autoPlay = action.payload;
    },
    selectVoice: (state, action: PayloadAction<number>) => {
      const voice = state.availableVoices[action.payload];
      if (voice) {
        state.selectedVoiceIndex = action.payload;
        state.settings.voice = voice.name;
        ttsService.setDefaultVoice(voice);
      }
    },
    addToQueue: (state, action: PayloadAction<string>) => {
      state.queue.push(action.payload);
    },
    removeFromQueue: (state, action: PayloadAction<number>) => {
      state.queue.splice(action.payload, 1);
    },
    clearQueue: (state) => {
      state.queue = [];
      ttsService.clearQueue();
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Initialize TTS
      .addCase(initializeTTS.pending, (state) => {
        state.error = null;
      })
      .addCase(initializeTTS.fulfilled, (state, action) => {
        state.isSupported = true;
        state.availableVoices = action.payload;

        // 영어 음성 자동 선택 (en-US 우선)
        const englishVoiceIndex = action.payload.findIndex(
          voice => voice.lang === 'en-US'
        );
        if (englishVoiceIndex !== -1) {
          state.selectedVoiceIndex = englishVoiceIndex;
          state.settings.voice = action.payload[englishVoiceIndex].name;
          ttsService.setDefaultVoice(action.payload[englishVoiceIndex]);
        }
      })
      .addCase(initializeTTS.rejected, (state, action) => {
        state.isSupported = false;
        state.error = action.error.message || 'Failed to initialize TTS';
      })
      // Speak text
      .addCase(speakText.pending, (state, action) => {
        state.isSpeaking = true;
        state.isPaused = false;
        state.currentText = action.meta.arg.text;
        state.error = null;
      })
      .addCase(speakText.fulfilled, (state) => {
        state.isSpeaking = false;
        state.currentText = null;
      })
      .addCase(speakText.rejected, (state, action) => {
        state.isSpeaking = false;
        state.currentText = null;
        state.error = action.error.message || 'Failed to speak text';
      })
      // Speak with chunks
      .addCase(speakWithChunks.pending, (state, action) => {
        state.isSpeaking = true;
        state.isPaused = false;
        state.currentText = action.meta.arg.text;
        state.error = null;
      })
      .addCase(speakWithChunks.fulfilled, (state) => {
        state.isSpeaking = false;
        state.currentText = null;
      })
      .addCase(speakWithChunks.rejected, (state, action) => {
        state.isSpeaking = false;
        state.currentText = null;
        state.error = action.error.message || 'Failed to speak text';
      });
  }
});

export const {
  setIsSpeaking,
  setIsPaused,
  pauseSpeech,
  resumeSpeech,
  cancelSpeech,
  updateSettings,
  setRate,
  setPitch,
  setVolume,
  setLanguage,
  setAutoPlay,
  selectVoice,
  addToQueue,
  removeFromQueue,
  clearQueue,
  setError
} = ttsSlice.actions;

export default ttsSlice.reducer;