import { LearningSession } from '@/types';

const LEARNING_SESSION_KEY = 'learningSession';

const isLearningSession = (data: unknown): data is LearningSession => {
  if (typeof data !== 'object' || data === null) {
    return false;
  }
  
  const session = data as Record<string, unknown>;
  
  return (
    'selectedCategory' in session &&
    'selectedKeyword' in session &&
    'difficulty' in session &&
    'wordCount' in session &&
    'wordCards' in session &&
    Array.isArray(session.wordCards)
  );
};

export const SessionStorageUtil = {
  saveLearningSession: (sessionData: LearningSession): void => {
    try {
      sessionStorage.setItem(LEARNING_SESSION_KEY, JSON.stringify(sessionData));
    } catch (error) {
      console.error('Failed to save learning session to sessionStorage:', error);
    }
  },

  loadLearningSession: (): LearningSession | null => {
    try {
      const stored = sessionStorage.getItem(LEARNING_SESSION_KEY);
      if (!stored) return null;
      
      const parsed = JSON.parse(stored);
      
      if (!isLearningSession(parsed)) {
        console.warn('Invalid learning session data in sessionStorage');
        return null;
      }
      
      return parsed;
    } catch (error) {
      console.error('Failed to load learning session from sessionStorage:', error);
      return null;
    }
  }
};