import Text from '@/components/atoms/Text';
import Tooltip from '@/components/atoms/Tooltip';
import PhonemeChart from './components/PhonemeChart';
import { useTTS } from '@/hooks/useTTS';
import { WordAnalysisDisplayProps } from './WordAnalysisDisplay.types';
import styles from './WordAnalysisDisplay.module.scss';

function WordAnalysisDisplay({ wordAnalysis }: WordAnalysisDisplayProps) {
  const { speak } = useTTS();
  
  const getScoreClass = (score: number) => {
    if (score >= 90) return styles.excellent;
    if (score >= 70) return styles.good;
    return styles.needsWork;
  };

  const handleWordClick = (word: string) => {
    speak(word, { lang: 'en-US' });
  };


  return (
    <div className={styles.container}>
      <div className={styles.wordsContainer}>
        {wordAnalysis.map((word, index) => (
          <div key={index} className={styles.wordPair}>
            <Tooltip content="들어보기" placement="top">
              <div 
                className={styles.answerText}
                onClick={() => handleWordClick(word.answer)}
              >
                <Text size="lg" weight="bold" className={styles.answerWord}>
                  {word.answer}
                </Text>
              </div>
            </Tooltip>
            
            <Tooltip
              content={
                <PhonemeChart
                  score={word.score || 0}
                  phonemes={word.phonemes}
                  feedback={word.feedback}
                />
              }
              placement="auto"
            >
              <div className={styles.submitWordWrapper}>
                <Text 
                  size="lg" 
                  weight="bold" 
                  className={`${styles.submitText} ${getScoreClass(word.score || 0)}`}
                >
                  {word.submit}
                </Text>
              </div>
            </Tooltip>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WordAnalysisDisplay;