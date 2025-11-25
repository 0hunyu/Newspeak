import { GrammarCheck, ContextCheck, WordUsage, WordAnalysis } from '@/types/api';

// AssessmentTabs 컴포넌트 전용 타입
export type TabType = 'pronunciation' | 'grammar' | 'context' | 'wordUsage' | 'feedback';

export interface AssessmentTabsProps {
  overallScore: number;
  wordAnalysis?: WordAnalysis[];
  grammarCheck?: GrammarCheck;
  contextCheck?: ContextCheck;
  wordUsage?: WordUsage;
  feedback?: {
    strengths: string[];
    improvements: string[];
  };
  referenceAnswer?: {
    content: string;
    content_ko: string;
  };
}