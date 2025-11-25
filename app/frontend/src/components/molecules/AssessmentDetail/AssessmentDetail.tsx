import { useState, useEffect } from 'react';
import Card from '@/components/atoms/Card';
import Text from '@/components/atoms/Text';
import TTSButton from '@/components/atoms/TTSButton';
import Tooltip from '@/components/atoms/Tooltip';
import WordReplacementGrid from '@/components/molecules/WordReplacementGrid';
import { useTTS } from '@/hooks/useTTS';
import { splitSentenceIntoWords } from '@/utils/stringUtils';
import { AssessmentDetailProps } from './AssessmentDetail.types';
import styles from './AssessmentDetail.module.scss';
import { useWordbook } from '@hooks/api/useWordbook.ts';
import { WordbookItem } from '@/types/api';

function AssessmentDetail({ type, grammar, context, wordUsage, feedback, referenceAnswer }: AssessmentDetailProps) {
  
  const { speak } = useTTS();
  const { useToggleFavorite, useGetWords } = useWordbook();
  const { toggleFavorite } = useToggleFavorite();
  const { data: favoriteWordsData } = useGetWords();
  const [favoriteWords, setFavoriteWords] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (favoriteWordsData?.data?.content) {
      const wordSet = new Set(favoriteWordsData.data.content.map((word: WordbookItem) => word.word));
      setFavoriteWords(wordSet);
    }
  }, [favoriteWordsData]);

  const handleFavoriteToggle = (wordId: string, isFavorite: boolean) => {
    try {
      toggleFavorite(wordId, isFavorite);
      setFavoriteWords(prev => {
        const newSet = new Set(prev);
        if (isFavorite) {
          newSet.delete(wordId);
        } else {
          newSet.add(wordId);
        }
        return newSet;
      });
    } catch (error) {
      console.error('즐겨찾기 토글 실패:', error);
    }
  };

  if (!type) return null;


  const handleWordClick = (word: string) => {
    void speak(word, { lang: 'en-US' });
  };

  const renderGrammarDetail = () => {
    if (!grammar) return null;
    
    return (
      <div className={styles.detailContent}>
        <div className={`${styles.section} ${styles.contentSection}`}>
          <div className={styles.section}>
            <Text size="lg" weight="semibold">원문</Text>
            <Text className={styles.originalText}>{grammar.original}</Text>
          </div>
          
          <div className={styles.section}>
            <Text size="lg" weight="semibold">교정된 문장</Text>
            <Text className={styles.correctedText}>{grammar.corrected}</Text>
          </div>
        </div>
        
        <div className={`${styles.statsRow} ${styles.statsSection}`}>
          <div className={styles.stat}>
            <Text size="sm" color="secondary">오류 개수</Text>
            <Text size="xl" weight="bold" className={styles.errorCount}>
              {grammar.errors}개
            </Text>
          </div>
          <div className={styles.stat}>
            <Text size="sm" color="secondary">피드백</Text>
            <Text>{grammar.feedback}</Text>
          </div>
        </div>
      </div>
    );
  };

  const renderContextDetail = () => {
    if (!context) return null;
    
    return (
      <div className={styles.detailContent}>
        <div className={`${styles.section} ${styles.contentSection}`}>
          <div className={styles.section}>
            <Text size="lg" weight="semibold">원문</Text>
            <Text className={styles.originalText}>{context.original}</Text>
          </div>
          
          <div className={styles.section}>
            <Text size="lg" weight="semibold">자연스러운 표현</Text>
            <Text className={styles.correctedText}>{context.corrected}</Text>
          </div>
        </div>
        
        <div className={`${styles.statsRow} ${styles.statsSection}`}>
          <div className={styles.stat}>
            <Text size="sm" color="secondary">개선 포인트</Text>
            <Text size="xl" weight="bold" className={styles.errorCount}>
              {context.errors}개
            </Text>
          </div>
          <div className={styles.stat}>
            <Text size="sm" color="secondary">피드백</Text>
            <Text>{context.feedback}</Text>
          </div>
        </div>
      </div>
    );
  };

  const renderWordUsageDetail = () => {
    if (!wordUsage) return null;
    
    const displayWords = [
      ...wordUsage.used_words.slice(0, 6).map(word => ({ word, isUsed: true })),
      ...wordUsage.unused_words.slice(0, 6 - wordUsage.used_words.length).map(word => ({ word, isUsed: false }))
    ].slice(0, 6);
    
    return (
      <div className={styles.detailContent}>
        <WordReplacementGrid
          displayWords={displayWords}
          replaceCounts={{}}
          flippingCards={new Set()}
          canReplace={() => false}
          hasReplacementWords={false}
          showFavorite={true}
          favoriteWords={favoriteWords}
          onFavoriteToggle={handleFavoriteToggle}
          onWordReplace={() => {}}
        />
      </div>
    );
  };

  const renderFeedbackDetail = () => {
    if (!feedback) return null;
    
    return (
      <div className={styles.detailContent}>
        <div className={`${styles.section} ${styles.contentSection}`}>
          <div className={styles.section}>
            <Text size="lg" weight="semibold">잘한 점</Text>
            <div className={styles.strengthsArea}>
              {feedback.strengths.map((strength, index) => (
                <div key={index} className={styles.feedbackItem}>
                  <div className={styles.feedbackIcon}>✓</div>
                  <Text className={styles.feedbackText}>{strength}</Text>
                </div>
              ))}
            </div>
          </div>
          
          <div className={styles.section}>
            <Text size="lg" weight="semibold">개선할 점</Text>
            <div className={styles.improvementsArea}>
              {feedback.improvements.map((improvement, index) => (
                <div key={index} className={styles.feedbackItem}>
                  <div className={styles.feedbackIcon}>→</div>
                  <Text className={styles.feedbackText}>{improvement}</Text>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {referenceAnswer && (
          <div className={`${styles.section} ${styles.statsSection}`}>
            <div className={styles.headerWithTTS}>
              <Text size="lg" weight="semibold">AI 추천 문장</Text>
              <Tooltip content="전체 듣기" placement="top">
                <div className={styles.ttsButtonWrapper}>
                  <TTSButton
                    text={referenceAnswer}
                    size="small"
                    variant="icon"
                    language="en-US"
                    className={styles.ttsButton}
                  />
                  <Text size="xs" color="secondary" className={styles.ttsLabel}>
                    문장듣기
                  </Text>
                </div>
              </Tooltip>
            </div>
            <Card variant="glass" className={styles.referenceCard}>
              <div className={styles.interactiveSentence}>
                &ldquo;
                {splitSentenceIntoWords(referenceAnswer).map((word, index) => (
                  <Tooltip key={index} content="들어보기" placement="top">
                    <span
                      className={styles.clickableWord}
                      onClick={() => handleWordClick(word)}
                    >
                      {word}
                    </span>
                  </Tooltip>
                ))}
                &rdquo;
              </div>
            </Card>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={styles.container}>
      {type === 'grammar' && renderGrammarDetail()}
      {type === 'context' && renderContextDetail()}
      {type === 'wordUsage' && renderWordUsageDetail()}
      {type === 'feedback' && renderFeedbackDetail()}
    </div>
  );
}

export default AssessmentDetail;