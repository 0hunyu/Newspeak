import { motion } from 'framer-motion';
import Text from '@/components/atoms/Text';
import { LearningProgressMenuProps } from './LearningProgressMenu.types';
import styles from './LearningProgressMenu.module.scss';

function LearningProgressMenu({
  stepInfos,
  progressPercentage,
  className
}: LearningProgressMenuProps) {
  return (
    <div className={`${styles.progressMenu} ${className || ''}`}>
      <motion.div
        className={styles.progressBackground}
        initial={false}
        animate={{
          width: `${progressPercentage}%`,
        }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 30
        }}
      />

      {stepInfos.map((stepInfo, index) => (
        <div
          key={stepInfo.step}
          className={`${styles.stepItem} ${
            stepInfo.completed ? styles.completed : styles.pending
          }`}
        >
          <Text
            size="sm"
            weight={stepInfo.completed ? 'medium' : 'regular'}
            className={styles.stepLabel}
          >
            {stepInfo.label}
          </Text>

          <div className={styles.stepIndicator}>
            <span className={styles.stepNumber}>{index + 1}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default LearningProgressMenu;