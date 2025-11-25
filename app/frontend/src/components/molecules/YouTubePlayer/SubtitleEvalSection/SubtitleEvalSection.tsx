import { useLayoutEffect, useRef, useState } from 'react';
import { SubtitleEvalSectionProps } from './SubtitleEvalSection.types';
import './SubtitleEvalSection.scss';
import { useAudioRecording } from '@/hooks/useAudioRecording';
import AudioRecordingSection from '../../AudioRecordingSection';
import Card from '@/components/atoms/Card';
import Text from '@/components/atoms/Text';
import Chart from "react-apexcharts";
import { useDashboard } from '@/hooks/api/useDashboard';
import WordAnalysisDisplay from '../../WordAnalysisDisplay';
import { useDevice } from '@/hooks/useDevice';

export const SubtitleEvalSection = ({ wordAnalysis, subtitles, keywordId, submitAnswer, isNewsEval }: SubtitleEvalSectionProps) => {
  const device = useDevice();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheck, setIsCheck] = useState<boolean>(false);
  const { colors } = useDashboard();
  const [score, setScore] = useState<number>(0);

  const handleAudioSubmit = async (audioBlob: Blob, _duration: number) => {
    if (!keywordId) {
      alert('필수 정보가 누락되었습니다.');
      return;
    }

    try {
      setIsCheck(true);
      setIsSubmitting(true);
      const res = await submitAnswer(audioBlob, keywordId);
      console.log(res);
      setScore(res.jsonData.overall_score)
      setIsSubmitting(false);

    } catch (error) {
      console.error('Failed to submit answer:', error);
      alert('채점 요청 실패');
    } finally {
      setIsSubmitting(false);
    }
  };

  const audioRecording = useAudioRecording(handleAudioSubmit);

  const chartRef = useRef<HTMLDivElement>(null);
  const [chartSize, setChartSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0
  });

  useLayoutEffect(() => {
    requestAnimationFrame(() => {
      if (chartRef.current) {
        const height = chartRef.current.offsetHeight;
        setChartSize({
          width: height,
          height: height
        });
      }
    });
  }, [subtitles]);

  return (
    <Card className="eval">
      <div className="eval__header">
        <h3>Evaluation</h3>
      </div>
      <div className='eval__container'>
        {(subtitles || isNewsEval) && <>
          <Card className='eval__container__top'>
            {/* <Text size="lg" weight="semibold">{isCheck ? text || '채점 중...' : "학습을 시작하세요"}</Text> */}
            <WordAnalysisDisplay wordAnalysis={wordAnalysis || []} />
          </Card>
          <div className='eval__container__bottom'>
            {device == 'desktop' &&
              <div ref={chartRef} className='eval__container__bottom__left'>
                {isCheck ? wordAnalysis.length != 0 &&
                  <Chart
                    options={{
                      plotOptions: {
                        radialBar: {
                          hollow: {
                            margin: 0,
                            size: "60%",
                          },
                          dataLabels: {
                            name: {
                              offsetY: 20,
                              color: colors.primary,
                              fontSize: "13px",
                              show: true
                            },
                            value: {
                              offsetY: -20,
                              color: colors.primary,
                              fontSize: "20px",
                              show: true,
                              formatter: (val: number) => `${val}`
                            }
                          }
                        }
                      },
                      labels: ["발음 점수"],
                      legend: {
                        show: false,
                      },
                      stroke: {
                        lineCap: "round" as const,
                      },
                      colors: ["#a0ccfeff"],
                      fill: {
                        type: "gradient",
                        gradient: {
                          shade: "dark",
                          type: "vertical",
                          gradientToColors: [colors.primary],
                          stops: [0, 100]
                        }
                      },
                    }}
                    series={[score]}
                    type="radialBar"
                    width={chartSize.width * 0.95}
                    height={chartSize.height * 0.95}
                  />
                  : <Text>점수가 표기됩니다.</Text>
                }
              </div>
            }
            <Card className='eval__container__bottom__right'>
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
                onSubmit={audioRecording.handleSubmit}
                isSubmitting={isSubmitting}
              />
            </Card>
          </div>
        </>}
      </div>
    </Card>
  );
};