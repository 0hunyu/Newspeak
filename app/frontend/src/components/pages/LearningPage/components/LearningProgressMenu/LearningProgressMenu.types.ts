import { LearningStepInfo } from '@/hooks/useRouteValidation';

export interface LearningProgressMenuProps {
  stepInfos: LearningStepInfo[];
  progressPercentage: number;
  className?: string;
}