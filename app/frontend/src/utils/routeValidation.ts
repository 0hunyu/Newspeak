import { Category } from '@/types';

export interface RouteValidationOptions {
  categoryId?: string;
  keywordId?: string;
  difficultyLevel?: string;
  sentenceId?: string;
  categories?: Category[];
}

export const validateRoute = (params: RouteValidationOptions): { isValid: boolean; redirectTo?: string } => {
  const { categoryId, keywordId, difficultyLevel, sentenceId, categories } = params;

  // 카테고리 검증
  if (categoryId) {
    if (!categories || categories.length === 0) {
      return { isValid: false, redirectTo: '/learning/category' };
    }
    const categoryExists = categories.some(c => c.code === categoryId);
    if (!categoryExists) {
      return { isValid: false, redirectTo: '/learning/category' };
    }
  }

  // 키워드 검증 - 카테고리가 필요
  if (keywordId) {
    if (!categoryId) {
      return { isValid: false, redirectTo: '/learning/category' };
    }
  }

  // 난이도 검증 - 카테고리와 키워드가 필요
  if (difficultyLevel) {
    if (!categoryId || !keywordId) {
      return { isValid: false, redirectTo: '/learning/category' };
    }
    const validDifficulties = ['easy', 'normal', 'hard'];
    if (!validDifficulties.includes(difficultyLevel)) {
      return { isValid: false, redirectTo: '/learning/category' };
    }
  }

  // 문장 검증 - 모든 이전 단계가 필요
  if (sentenceId) {
    if (!categoryId || !keywordId || !difficultyLevel) {
      return { isValid: false, redirectTo: '/learning/category' };
    }
  }

  return { isValid: true };
};