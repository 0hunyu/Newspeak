import { useRef } from 'react';
import { motion, MotionValue, useTransform, useInView } from 'framer-motion';
import Text from '@/components/atoms/Text';
import { learningSteps } from '../../data/homePageData';
import styles from './LearningSection.module.scss';

interface LearningSectionProps {
  scrollProgress: MotionValue<number>;
}

function LearningSection({ scrollProgress }: LearningSectionProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, amount: 0.2 });


  const sectionProgress = useTransform(scrollProgress, [0.6, 0.8], [0, 1]);

  return (
    <section id="section-6" className={styles.learningSection}>
      <div ref={ref} className={styles.learningContainer}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8 }}
          className={styles.learningContent}
        >
          <motion.div style={{ opacity: useTransform(sectionProgress, [0, 1], [0.7, 1]) }}>
            <Text as="h2" size="4xl" weight="bold" align="center">
              자유롭게 표현하고,<br />
              자세하게 분석해보세요.
            </Text>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <Text size="lg" align="center">
              발음 평가 AI 모델이<br />
              여러분의 프리토킹과 함께 합니다.
            </Text>
          </motion.div>
        </motion.div>

        {/* Floating learning step cards */}
        <div className={styles.floatingLearningContainer}>
          {learningSteps.map((step, index) => (
            <motion.div
              key={index}
              className={`${styles.learningStepCard} ${styles[`learningStep${index + 1}`]}`}
              initial={{ opacity: 0, scale: 0.8, y: 100 }}
              animate={isInView ? {
                opacity: 0.95,
                scale: 1,
                y: 0
              } : {
                opacity: 0,
                scale: 0.8,
                y: 100
              }}
              transition={{
                delay: index * 0.2 + 0.2,
                duration: 0.8,
                ease: "easeOut"
              }}
              whileHover={{
                scale: 1.05,
                y: -10,
                transition: { duration: 0.2 }
              }}
            >
              <div className={styles.stepNumber}>{step.step}</div>
              <div className={styles.stepIcon}>{step.icon}</div>
              <div className={styles.stepTitle}>{step.title}</div>
              <div className={styles.stepDescription}>{step.description}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default LearningSection;