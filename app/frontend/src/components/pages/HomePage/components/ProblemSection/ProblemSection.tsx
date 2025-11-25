import { useRef } from 'react';
import { motion, MotionValue, useTransform, useInView } from 'framer-motion';
import Text from '@/components/atoms/Text';
import { wordTransforms } from '../../data/homePageData';
import styles from './ProblemSection.module.scss';

interface ProblemSectionProps {
  scrollProgress: MotionValue<number>;
}

function ProblemSection({ scrollProgress }: ProblemSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: false, amount: 0.2 });


  const sectionProgress = useTransform(scrollProgress, [0.12, 0.20], [0, 1]);
  const textOpacity = useTransform(sectionProgress, [0, 0.5, 1], [0.3, 0.8, 1]);

  return (
    <section id="section-2" className={styles.problemSection}>
      <div ref={ref} className={styles.problemContainer}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.8 }}
          className={styles.problemContent}
        >
          {/* Floating words animation */}
          <div className={styles.floatingTransformWords}>
            {wordTransforms.map((word, index) => (
              <motion.div
                key={index}
                className={styles.transformWord}
                style={{ left: `50%`, top: `50%`, x: word.x, y: word.y }}
                initial={{ opacity: 0, scale: 0 }}
                animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
                transition={{ delay: index * 0.1 + 0.2, duration: 0.6 }}
              >
                <motion.span
                  style={{ opacity: useTransform(sectionProgress, [0, 0.7], [1, 0]) }}
                >
                  {word.korean}
                </motion.span>
                <motion.span
                  style={{
                    opacity: useTransform(sectionProgress, [0.3, 1], [0, 1]),
                    position: 'absolute',
                    left: 0,
                    top: 0
                  }}
                >
                  {word.english}
                </motion.span>
              </motion.div>
            ))}
          </div>

          <motion.div style={{ opacity: textOpacity }}>
            <Text as="h1" size="4xl" weight="bold" align="center">
              이제 따라읽기만 하지 말고,<br />
              내 생각을 자유롭게 프리토킹
            </Text>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default ProblemSection;