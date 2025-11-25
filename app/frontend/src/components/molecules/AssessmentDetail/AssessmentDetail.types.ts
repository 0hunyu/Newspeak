import { GrammarCheck, ContextCheck, WordUsage } from '@/types/api';

export type DetailType = 'grammar' | 'context' | 'wordUsage' | 'feedback' | null;

export interface AssessmentDetailProps {
  type: DetailType;
  grammar?: GrammarCheck;
  context?: ContextCheck;
  wordUsage?: WordUsage;
  feedback?: {
    strengths: string[];
    improvements: string[];
  };
  referenceAnswer?: string;
}