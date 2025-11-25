export interface Phoneme {
  target: string;
  score: number;
}

export interface PhonemeChartProps {
  score: number;
  phonemes?: Phoneme[];
  feedback?: string;
}