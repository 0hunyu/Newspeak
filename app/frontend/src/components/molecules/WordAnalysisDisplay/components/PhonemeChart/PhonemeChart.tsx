import Text from '@/components/atoms/Text';
import { getScoreClass } from '@/utils/scoreUtils';
import { PhonemeChartProps } from './PhonemeChart.types';
import styles from './PhonemeChart.module.scss';

function PhonemeChart({ score, phonemes, feedback }: PhonemeChartProps) {
  const getScoreClassWithStyles = (score: number) => {
    const baseClass = getScoreClass(score);
    return styles[baseClass];
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Text size="lg" weight="bold" className={getScoreClassWithStyles(score)}>
          {score.toFixed(1)}점
        </Text>
      </div>
      
      <div className={styles.chart}>
        {(phonemes && phonemes.length > 0) ? (
          <svg className={styles.chartSvg} viewBox="0 0 320 150">
            <g className={styles.gridLines}>
              {[0, 25, 50, 75, 100].map((val) => (
                <g key={val}>
                  <line
                    x1="40"
                    y1={120 - val}
                    x2="300"
                    y2={120 - val}
                    stroke="#e5e5e5"
                    strokeDasharray="2,2"
                  />
                  <text
                    x="30"
                    y={125 - val}
                    textAnchor="end"
                    fill="#666"
                    fontSize="10"
                  >
                    {val}
                  </text>
                </g>
              ))}
            </g>
            
            <line x1="40" y1="120" x2="300" y2="120" stroke="#ddd" />
            
            <path
              className={styles.chartLine}
              d={(() => {
                const points = phonemes.map((phoneme, index, arr) => {
                  const x = 40 + (index / Math.max(1, arr.length - 1)) * 260;
                  const y = 120 - (phoneme.score || 0);
                  return { x, y };
                });
                
                if (points.length === 0) return '';
                if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
                
                let path = `M ${points[0].x} ${points[0].y}`;
                
                for (let i = 1; i < points.length; i++) {
                  const prev = points[i - 1];
                  const curr = points[i];
                  
                  const cpx = (prev.x + curr.x) / 2;

                  const heightDiff = Math.abs(prev.y - curr.y);
                  const curveFactor = Math.min(heightDiff * 0.2, 15);
                  const cpy = (prev.y + curr.y) / 2 - curveFactor;
                  
                  path += ` Q ${cpx} ${cpy}, ${curr.x} ${curr.y}`;
                }
                
                return path;
              })()}
            />
            
            {phonemes.map((phoneme, index, arr) => {
              const x = 40 + (index / Math.max(1, arr.length - 1)) * 260;
              const y = 120 - (phoneme.score || 0);
              return (
                <g key={index}>
                  <circle
                    cx={x}
                    cy={y}
                    r="4"
                    className={`${styles.chartPoint} ${getScoreClassWithStyles(phoneme.score || 0)}`}
                  />
                  <text
                    x={x}
                    y="140"
                    textAnchor="middle"
                    fill="#333"
                    fontSize="11"
                    className={styles.phonemeLabel}
                  >
                    {phoneme.target || ''}
                  </text>
                </g>
              );
            })}
          </svg>
        ) : (
          <div className={styles.noData}>
            <Text size="sm" color="secondary">
              음소 분석 데이터가 없습니다
            </Text>
          </div>
        )}
      </div>
      
      <Text size="sm" color="secondary" className={styles.feedback}>
        {feedback || '피드백이 없습니다.'}
      </Text>
    </div>
  );
}

export default PhonemeChart;