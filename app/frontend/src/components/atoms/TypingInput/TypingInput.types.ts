export interface TypingInputProps {
  placeholder?: string;
  onSubmit: (value: string) => void;
  onInputChange?: (value: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
  correctAnswer?: string; // 정답 (비교용)
}