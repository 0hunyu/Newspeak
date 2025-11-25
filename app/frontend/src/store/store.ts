import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer, PersistConfig } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import userReducer from './slices/userSlice';
import learningReducer from './slices/learningSlice';
import ttsReducer from './slices/ttsSlice';
import { RootState } from '@/types/store';

const persistConfig: PersistConfig<RootState> = {
  key: 'root',
  version: 1,
  storage,
  whitelist: ['user']
};

const rootReducer = combineReducers({
  user: userReducer,
  learning: learningReducer,
  tts: ttsReducer
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE', 'learning/stopRecording', 'tts/speak', 'tts/initializeTTS', 'tts/initialize/fulfilled'],
        ignoredPaths: ['learning.recording.audioBlob', 'tts.availableVoices'],
        ignoredActionsPaths: ['payload.0', 'payload']
      }
    })
});

export type AppDispatch = typeof store.dispatch;
export type AppRootState = ReturnType<typeof store.getState>;

export const persistor = persistStore(store);