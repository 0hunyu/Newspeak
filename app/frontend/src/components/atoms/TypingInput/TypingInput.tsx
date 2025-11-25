import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { TypingInputProps } from './TypingInput.types';
import styles from './TypingInput.module.scss';

function TypingInput({
  placeholder = '',
  onSubmit,
  onInputChange,
  disabled = false,
  autoFocus = false,
  className = '',
  correctAnswer
}: TypingInputProps) {
  const [value, setValue] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const handleSubmit = () => {
    if (value.trim() && !disabled) {
      setIsSubmitted(true);

      if (correctAnswer) {
        const correct = value.trim().toLowerCase() === correctAnswer.toLowerCase();
        setIsCorrect(correct);
      }

      onSubmit(value.trim());

      // Reset after feedback
      setTimeout(() => {
        setValue('');
        setIsSubmitted(false);
        setIsCorrect(null);
      }, 1500);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    onInputChange?.(e.target.value);
  };

  const getInputClassName = () => {
    const classes = [styles.input];
    if (isSubmitted) {
      if (isCorrect === true) classes.push(styles.correct);
      else if (isCorrect === false) classes.push(styles.incorrect);
    }
    if (className) classes.push(className);
    return classes.join(' ');
  };

  return (
    <div className={styles.container}>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleSubmit}
        placeholder={placeholder}
        disabled={disabled || isSubmitted}
        className={getInputClassName()}
      />
      {isSubmitted && isCorrect !== null && (
        <div className={styles.feedback}>
          {isCorrect ? '✓ 정답!' : '✗ 틀렸습니다'}
        </div>
      )}
    </div>
  );
}

export default TypingInput;