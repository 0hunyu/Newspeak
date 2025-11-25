import { motion } from 'framer-motion';
import { useRef, useEffect } from 'react';
import Text from '@/components/atoms/Text';
import styles from './GradingAnimation.module.scss';

interface GradingAnimationProps {
  words: string[];
}

function GradingAnimation({
  words
}: GradingAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 300;
    const height = 60;
    canvas.width = width;
    canvas.height = height;

    const barCount = 128;
    const barWidth = width / barCount;
    const actualBarWidth = 1;

    const animate = () => {
      ctx.fillStyle = 'transparent';
      ctx.clearRect(0, 0, width, height);

      const centerY = height / 2;
      const time = Date.now() * 0.002;

      for (let i = 0; i < barCount; i++) {
        // 부드러운 파형 생성
        const frequency1 = 0.1 + Math.sin(time * 0.5 + i * 0.2) * 0.05;
        const frequency2 = 0.15 + Math.cos(time * 0.7 + i * 0.3) * 0.03;

        const amplitude1 = Math.sin(time + i * frequency1) * (height / 3);
        const amplitude2 = Math.sin(time * 0.8 + i * frequency2) * (height / 5);
        const amplitude3 = Math.cos(time * 2 + i * 0.15) * (height / 8);

        const totalAmplitude = amplitude1 + amplitude2 + amplitude3;
        const barHeight = Math.abs(totalAmplitude) + 5;

        const x = i * barWidth + (barWidth - actualBarWidth) / 2; // 중앙 정렬
        const barTop = centerY - barHeight / 2;

        // 그라데이션 효과
        const gradient = ctx.createLinearGradient(0, barTop, 0, barTop + barHeight);
        gradient.addColorStop(0, '#6B5CFF');
        gradient.addColorStop(0.5, '#8B7DFF');
        gradient.addColorStop(1, '#6B5CFF');

        ctx.fillStyle = gradient;
        ctx.fillRect(x, barTop, actualBarWidth, barHeight); // 얇은 막대
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const getWordPosition = (index: number, total: number) => {
    const angle = (index / total) * Math.PI * 2;
    const radius = 50;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius
    };
  };

  return (
    <div className={styles.container}>
      <div className={styles.waveformCenter}>
        <canvas ref={canvasRef} className={styles.waveform} />
        <div className={styles.analyzingText}>
          <Text size="sm" color="secondary">
            AI가 음성을 분석중입니다...
          </Text>
        </div>
      </div>

      {words.map((word, index) => {
        const position = getWordPosition(index, words.length);

        return (
          <motion.div
            key={word}
            className={styles.floatingWord}
            initial={{
              x: position.x,
              y: position.y,
              opacity: 0
            }}
            animate={{
              x: [
                position.x,
                position.x + (Math.random() - 0.5) * 15,
                position.x
              ],
              y: [
                position.y,
                position.y + (Math.random() - 0.5) * 15,
                position.y
              ],
              opacity: [0.3, 1, 0.3]
            }}
            transition={{
              x: {
                duration: 4 + Math.random() * 2,
                repeat: Infinity,
                ease: "easeInOut"
              },
              y: {
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                ease: "easeInOut"
              },
              opacity: {
                duration: 2 + Math.random(),
                repeat: Infinity,
                ease: "easeInOut"
              }
            }}
          >
            {word}
          </motion.div>
        );
      })}
    </div>
  );
}

export default GradingAnimation;