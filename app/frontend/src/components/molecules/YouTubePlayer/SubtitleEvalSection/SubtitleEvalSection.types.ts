import { Subtitle } from "../SubtitleList";

export interface SubtitleEvalSectionProps {
  wordAnalysis?: any,
  subtitles?: Subtitle[],
  keywordId: string,
  submitAnswer: Function,
  isNewsEval?: boolean
}