import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import Card from '@/components/atoms/Card';
import Text from '@/components/atoms/Text';
import Button from '@/components/atoms/Button';
import AudioRecordingSection from '@/components/molecules/AudioRecordingSection';
import WordReplacementGrid from '@/components/molecules/WordReplacementGrid';
import GradingAnimation from '@/components/molecules/GradingAnimation/GradingAnimation';
import { useLearning } from '@/hooks/api/useLearning';
import { useAudioRecording } from '@/hooks/useAudioRecording';
import { useWordReplacement } from '@/hooks/useWordReplacement';
import { useNavigationBlock } from '@/hooks/useNavigationBlock';
import { setLearningInProgress } from '@/store/slices/learningSlice';
import styles from './SentenceCreation.module.scss';

function SentenceCreation() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { categoryId, keywordId, difficultyLevel } = useParams<{
    categoryId: string;
    keywordId: string;
    difficultyLevel: string;
  }>();
  
  const {
    currentSession,
    isLoading,
    isSubmitting,
    error,
    stopRecording,
    submitAnswer,
    replaceWord,
    restoreSession
  } = useLearning();
  
  // 네비게이션 가드 사용
  useNavigationBlock({ 
    when: true,
    message: '학습을 중단하고 이 페이지를 떠나시겠습니까?'
  });

  // 컴포넌트 마운트 시 학습 진행 상태 설정
  useEffect(() => {
    dispatch(setLearningInProgress(true));
    
    return () => {
      dispatch(setLearningInProgress(false));
    };
  }, [dispatch]);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const displayWords = currentSession.wordCards.map(card => card.currentWord);
  const hasReplacementWords = currentSession.wordCards.some(card => !card.hasBeenReplaced && card.replacementWord);

  const audioRecording = useAudioRecording(async (_audioBlob: Blob, duration: number) => {
    stopRecording(duration);
  });

  const wordReplacement = useWordReplacement();

  const handleSubmit = async () => {
    if (!audioRecording.audioBlob) {
      alert('녹음된 오디오가 없습니다.');
      return;
    }

    if (!categoryId || !keywordId || !difficultyLevel) {
      alert('필수 정보가 누락되었습니다.');
      return;
    }

    try {
      await submitAnswer(audioRecording.audioBlob);

      navigate(`/learning/category/${categoryId}/keyword/${keywordId}/difficulty/${difficultyLevel}/result`);
    } catch (error) {
      console.error('Failed to submit answer:', error);
      alert('채점 요청 실패');
    }
  };

  const handleWordReplace = (wordIndex: number) => {
    wordReplacement.handleWordReplace(wordIndex, replaceWord);
  };

  const handleEndLearning = () => {
    const shouldEnd = window.confirm('학습을 종료하시겠습니까?\n저장되지 않은 진행 상황이 사라집니다.');
    if (shouldEnd) {
      dispatch(setLearningInProgress(false));
      navigate('/');
    }
  };

  return (
    <div className={styles.container}>
      <Card variant="glass" className={styles.sentenceCard}>
        <div className={styles.recordingSection}>
          {isSubmitting ? (
            <GradingAnimation
              words={displayWords.map(word => word.word)}
            />
          ) : (
            <AudioRecordingSection
              isRecording={audioRecording.isRecording}
              isPlaying={audioRecording.isPlaying}
              showActionButtons={audioRecording.showActionButtons}
              recordingTime={audioRecording.recordingTime}
              audioUrl={audioRecording.audioUrl}
              audioRecorder={audioRecording.audioRecorderRef.current}
              audioPlayerRef={audioRecording.audioPlayerRef}
              formatTime={audioRecording.formatTime}
              onRecordToggle={audioRecording.handleRecordToggle}
              onPlayPreview={audioRecording.handlePlayPreview}
              onReRecord={audioRecording.handleReRecord}
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
            />
          )}
        </div>

        <div className={styles.wordsSection}>
          {isLoading ? (
            <div className={styles.loadingContainer}>
              <Text size="lg" color="secondary">학습 단어를 준비 중...</Text>
            </div>
          ) : error ? (
            <div className={styles.errorContainer}>
              <Text size="lg" color="error">오류: {error}</Text>
            </div>
          ) : (
            <WordReplacementGrid
              displayWords={displayWords}
              replaceCounts={wordReplacement.replaceCounts}
              flippingCards={wordReplacement.flippingCards}
              canReplace={(wordIndex: number, hasReplacementWords: boolean) => {
                const card = currentSession.wordCards[wordIndex];
                return hasReplacementWords && card && !card.hasBeenReplaced && card.replacementWord !== null;
              }}
              hasReplacementWords={hasReplacementWords}
              onWordReplace={handleWordReplace}
            />
          )}
        </div>

        <div className={styles.endButtonSection}>
          <Button
            variant="secondary"
            size="small"
            onClick={handleEndLearning}
          >
            학습종료
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default SentenceCreation;