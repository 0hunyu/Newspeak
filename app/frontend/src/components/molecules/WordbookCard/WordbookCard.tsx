import { useRef, useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '@/components/atoms/Card';
import Text from '@/components/atoms/Text';
import Button from '@/components/atoms/Button';
import TTSButton from '@/components/atoms/TTSButton';
import FavoriteIcon from '@/components/atoms/FavoriteIcon';
import TypingInput from '@/components/atoms/TypingInput';
import AudioRecordingSection from '@/components/molecules/AudioRecordingSection';
import WordAnalysisDisplay from '@/components/molecules/WordAnalysisDisplay';
import { useAudioRecording } from '@/hooks/useAudioRecording';
import { WordbookCardProps, WordAnalysis } from './WordbookCard.types';
import styles from './WordbookCard.module.scss';

function WordbookCard({
  word,
  learningMode,
  isCurrentCard = false,
  onFavoriteToggle,
  onWordPronunciationSubmit,
  onWordInputSubmit,
  onMeaningInputSubmit,
  className
}: WordbookCardProps) {
  const [mode, setMode] = useState<'ready' | 'recording' | 'analyzing' | 'result'>('ready');
  const [analysisResult, setAnalysisResult] = useState<WordAnalysis[] | undefined>();
  const [isWordCorrect, setIsWordCorrect] = useState(false);
  const [isMeaningCorrect, setIsMeaningCorrect] = useState(false);
  const [showPronunciation, setShowPronunciation] = useState(false);
  const [animationType, setAnimationType] = useState<'none' | 'success' | 'error'>('none');
  const audioPlayerRef = useRef<HTMLAudioElement>(null);

  // 단어가 변경되면 정답 상태 및 힌트 초기화
  useEffect(() => {
    setIsWordCorrect(false);
    setIsMeaningCorrect(false);
    setShowPronunciation(false);
    setAnimationType('none');
  }, [word.id]);

  const handleSubmitAudio = useCallback(async (audioBlob: Blob, _duration: number) => {
    if (!onWordPronunciationSubmit) return;

    setMode('analyzing');

    try {
      const result = await onWordPronunciationSubmit(word.id, audioBlob);
      setAnalysisResult(result);
      setMode('result');
    } catch (error) {
      console.error('Failed to analyze pronunciation:', error);
      setMode('ready');
    }
  }, [onWordPronunciationSubmit, word.id]);

  const audioRecording = useAudioRecording(handleSubmitAudio);

  const handleReRecord = useCallback(() => {
    setMode('ready');
    setAnalysisResult(undefined);
    audioRecording.handleReRecord();
  }, [audioRecording]);
  
  const handleWordSubmit = useCallback((value: string) => {
    const isCorrect = value.toLowerCase() === word.word.toLowerCase();
    if (isCorrect) {
      setIsWordCorrect(true);
      setAnimationType('success');
    } else {
      setAnimationType('error');
    }
    setTimeout(() => setAnimationType('none'), 1500);
    onWordInputSubmit?.(word.id, value);
  }, [word.id, word.word, onWordInputSubmit]);

  const handleMeaningSubmit = useCallback((value: string) => {
    const isCorrect = value.trim() === word.meaning.trim();
    if (isCorrect) {
      setIsMeaningCorrect(true);
      setAnimationType('success');
    } else {
      setAnimationType('error');
    }
    setTimeout(() => setAnimationType('none'), 1500);
    onMeaningInputSubmit?.(word.id, value);
  }, [word.id, word.meaning, onMeaningInputSubmit]);

  const handleFavoriteClick = () => {
    if (onFavoriteToggle) {
      onFavoriteToggle(word.id, word.isFavorite);
    }
  };

  const renderContent = () => {
    switch (mode) {
      case 'ready':
      case 'recording':
        return (
          <div className={styles.recordingSection}>
            <AudioRecordingSection
              isRecording={audioRecording.isRecording}
              isPlaying={audioRecording.isPlaying}
              showActionButtons={audioRecording.showActionButtons}
              recordingTime={audioRecording.recordingTime}
              audioUrl={audioRecording.audioUrl}
              audioRecorder={audioRecording.audioRecorderRef.current}
              audioPlayerRef={audioPlayerRef}
              formatTime={audioRecording.formatTime}
              onRecordToggle={audioRecording.handleRecordToggle}
              onPlayPreview={audioRecording.handlePlayPreview}
              onReRecord={handleReRecord}
              onSubmit={audioRecording.handleSubmit}
              isSubmitting={false}
              noTitle={true}
            />
          </div>
        );

      case 'result':
        return analysisResult !== undefined ? (
          <div className={styles.analysisSection}>
            {analysisResult.length > 0 ? (
              <WordAnalysisDisplay wordAnalysis={analysisResult} />
            ) : (
              <Text size="sm" color="secondary">
                발음 분석 결과가 없습니다.
              </Text>
            )}
            <Button
              variant="primary"
              size="small"
              onClick={handleReRecord}
              className={styles.reRecordButton}
            >
              다시 녹음
            </Button>
          </div>
        ) : null;
      
      case 'analyzing':
      default:
        return (
          <div className={styles.loadingSection}>
            <div className={styles.loadingSpinner} />
            <Text size="sm" className={styles.loadingText}>
              발음을 분석하고 있습니다...
            </Text>
          </div>
        );
    }
  };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: animationType !== 'none' ? [1, 1.05, 1] : 1
      }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <Card variant="glass" className={`${styles.card} ${animationType !== 'none' ? styles[animationType] : ''}`}>
        {/* Header */}
        <div className={styles.header}>
          <div />
          <motion.button
            className={styles.favoriteButton}
            onClick={handleFavoriteClick}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            aria-label={word.isFavorite ? "즐겨찾기 해제" : "즐겨찾기 추가"}
          >
            <FavoriteIcon size={20} filled={word.isFavorite} />
          </motion.button>
        </div>

        {/* Content */}
        <div className={styles.content}>
          {/* Word - 조건부 렌더링 */}
          {learningMode === '단어 학습' && !isWordCorrect ? (
            <div className={styles.wordInput}>
              <TypingInput
                placeholder="영단어를 입력하세요"
                correctAnswer={word.word}
                onSubmit={handleWordSubmit}
                autoFocus={isCurrentCard}
              />
            </div>
          ) : (
            <div className={styles.wordText}>
              {word.word}
            </div>
          )}

          {/* Pronunciation with TTS - 단어 학습 모드일 때는 힌트 버튼 표시 */}
          {learningMode === '단어 학습' && !isWordCorrect ? (
            <div className={styles.pronunciationRow}>
              {!showPronunciation ? (
                <Button
                  size="small"
                  onClick={() => setShowPronunciation(true)}
                  className={styles.hintButton}
                >
                  발음기호 힌트보기
                </Button>
              ) : (
                <>
                  <TTSButton
                    text={word.word}
                    size="small"
                    variant="icon"
                    language="en-US"
                    className={styles.ttsButton}
                  />
                  <Text size="lg" className={styles.pronunciation}>
                    [{word.pronunciation}]
                  </Text>
                </>
              )}
            </div>
          ) : (
            <div className={styles.pronunciationRow}>
              <TTSButton
                text={word.word}
                size="small"
                variant="icon"
                language="en-US"
                className={styles.ttsButton}
              />
              <Text size="lg" className={styles.pronunciation}>
                [{word.pronunciation}]
              </Text>
            </div>
          )}

          {/* Meaning - 조건부 렌더링 */}
          {learningMode === '뜻 학습' && !isMeaningCorrect ? (
            <div className={styles.meaningInput}>
              <TypingInput
                placeholder="한글 뜻을 입력하세요"
                correctAnswer={word.meaning}
                onSubmit={handleMeaningSubmit}
                autoFocus={isCurrentCard}
              />
            </div>
          ) : (
            <div className={styles.meaning}>
              {word.meaning}
            </div>
          )}
        </div>

        {/* Dynamic Content - 발음연습일 때만 표시 */}
        {learningMode === '발음연습' && renderContent()}
      </Card>
    </motion.div>
  );
}

export default WordbookCard;