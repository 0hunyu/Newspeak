import Button from '@/components/atoms/Button';
import Text from '@/components/atoms/Text';
import AudioControlButton from '@/components/molecules/AudioControlButton';
import AudioVisualizer from '@/components/molecules/AudioVisualizer';
import { AudioRecordingSectionProps } from './AudioRecordingSection.types';
import { SENTENCE_CREATION_CONFIG } from '@/constants/sentenceCreation';
import styles from './AudioRecordingSection.module.scss';

function AudioRecordingSection({
  isRecording,
  isPlaying,
  showActionButtons,
  recordingTime,
  audioUrl,
  audioRecorder,
  audioPlayerRef,
  formatTime,
  onRecordToggle,
  onPlayPreview,
  onReRecord,
  onSubmit,
  isSubmitting,
  noTitle
}: AudioRecordingSectionProps) {
  const getTitle = () => {
    if (isRecording) return formatTime(recordingTime);
    if (showActionButtons) return '녹음 완료';
    return '자유롭게 문장을 만들어보세요';
  };

  return (
    <div className={styles.container}>
      {!noTitle &&
        <div className={styles.titleSection}>
          <Text as="h1" size="lg" weight="bold" align="center">
            {getTitle()}
          </Text>
        </div>
      }

      <div className={styles.audioSection}>
        <AudioVisualizer
          audioUrl={audioUrl || undefined}
          stream={audioRecorder?.getStream() || undefined}
          audioContext={audioRecorder?.getAudioContext() || undefined}
          isRecording={isRecording}
          isPlaying={isPlaying}
          audioElement={audioPlayerRef?.current || undefined}
          height={80}
          barCount={SENTENCE_CREATION_CONFIG.AUDIO.VISUALIZER_BAR_COUNT}
          color={SENTENCE_CREATION_CONFIG.AUDIO.VISUALIZER_COLOR}
        />

        {audioUrl && (
          <audio
            ref={audioPlayerRef}
            src={audioUrl}
            preload="metadata"
            style={{ display: 'none' }}
          />
        )}
      </div>

      <div className={styles.recordSection}>
        <div className={styles.audioControlsContainer}>
          {showActionButtons && (
            <Button
              variant="secondary"
              size="small"
              onClick={onReRecord}
              disabled={isSubmitting}
            >
              다시 녹음
            </Button>
          )}

          <AudioControlButton
            mode={showActionButtons ? "play" : "record"}
            isActive={showActionButtons ? isPlaying : isRecording}
            size="small"
            onToggle={showActionButtons ? onPlayPreview : onRecordToggle}
            disabled={isSubmitting}
          />

          {showActionButtons && (
            <Button
              variant="primary"
              size="small"
              onClick={onSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? '채점 중...' : '채점하기'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default AudioRecordingSection;