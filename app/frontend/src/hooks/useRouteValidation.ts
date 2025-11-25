import { useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useLearning } from '@/hooks/api/useLearning';
import { Difficulty } from '@/types';

export type LearningStep = 'category' | 'keyword' | 'difficulty' | 'sentence' | 'result';

export interface LearningStepInfo {
  step: LearningStep;
  label: string;
  completed: boolean;
}

const LEARNING_STEPS: Record<LearningStep, string> = {
  category: '카테고리 선택',
  keyword: '키워드 선택', 
  difficulty: '학습 설정',
  sentence: '프리토킹',
  result: '학습 결과'
};

export const useRouteValidation = (requiredParams: string[] = []) => {
  const params = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { categories } = useLearning();

  // 현재 단계 계산
  const currentStep: LearningStep = useMemo(() => {
    const path = location.pathname;
    if (path.includes('/result')) return 'result';
    if (path.includes('/sentence')) return 'sentence';
    if (path.includes('/difficulty')) return 'difficulty';
    if (path.includes('/keyword')) return 'keyword';
    return 'category';
  }, [location.pathname]);

  // 단계별 정보 생성
  const stepInfos: LearningStepInfo[] = useMemo(() => {
    const steps: LearningStep[] = ['category', 'keyword', 'difficulty', 'sentence', 'result'];
    const currentStepIndex = steps.indexOf(currentStep);

    return steps.map((step, index) => ({
      step,
      label: LEARNING_STEPS[step],
      completed: index <= currentStepIndex
    }));
  }, [currentStep]);

  // 진행률 계산
  const progressPercentage = useMemo(() => {
    const steps: LearningStep[] = ['category', 'keyword', 'difficulty', 'sentence', 'result'];
    const currentStepIndex = steps.indexOf(currentStep);
    return ((currentStepIndex + 1) / steps.length) * 100;
  }, [currentStep]);

  useEffect(() => {
    // 카테고리 로딩이 완료되면 검증 시작
    if (categories && categories.length > 0) {
      // 카테고리 검증
      if (requiredParams.includes('categoryId') && params.categoryId) {
        const categoryExists = categories.some(c => c.code === params.categoryId);
        if (!categoryExists) {
          navigate('/learning/category', { replace: true });
          return;
        }
      }

      // 키워드 검증
      if (requiredParams.includes('keywordId') && params.keywordId) {
        if (!params.categoryId) {
          navigate('/learning/category', { replace: true });
          return;
        }
      }

      // 난이도 검증
      if (requiredParams.includes('difficultyLevel') && params.difficultyLevel) {
        if (!params.categoryId || !params.keywordId) {
          navigate('/learning/category', { replace: true });
          return;
        }
        const validDifficulties: Difficulty[] = ['low', 'medium', 'high'];
        if (!validDifficulties.includes(params.difficultyLevel as Difficulty)) {
          navigate('/learning/category', { replace: true });
          return;
        }
      }

      // 문장 검증
      if (requiredParams.includes('sentenceId') && params.sentenceId) {
        if (!params.categoryId || !params.keywordId || !params.difficultyLevel) {
          navigate('/learning/category', { replace: true });
          return;
        }
      }
    }
  }, [params, categories, navigate, requiredParams]);

  return {
    isLoading: !categories || categories.length === 0,
    params,
    currentStep,
    stepInfos,
    progressPercentage
  };
};