import { motion, MotionValue, useTransform } from 'framer-motion';
import Text from '@/components/atoms/Text';
import styles from './HeroSection.module.scss';

interface HeroSectionProps {
  scrollProgress: MotionValue<number>;
}

const FloatingWord = ({ word, delay = 0 }: { word: string; delay?: number }) => (
  <motion.div
    className={styles.floatingWord}
    initial={{ opacity: 0, y: 50 }}
    animate={{
      opacity: [0, 1, 1, 0],
      y: [50, -20, -40, -100],
      x: [0, 20, -20, 0]
    }}
    transition={{
      duration: 8,
      delay,
      repeat: Infinity,
      ease: "easeInOut"
    }}
  >
    {word}
  </motion.div>
);

function HeroSection({ scrollProgress }: HeroSectionProps) {
  const heroY = useTransform(scrollProgress, [0, 0.2], [0, -100]);
  const heroOpacity = useTransform(scrollProgress, [0, 0.2], [1, 0]);
  const heroScale = useTransform(scrollProgress, [0, 0.2], [1, 0.8]);

  return (
    <section id="section-1" className={styles.heroSection}>
      <motion.div
        className={styles.heroContent}
        style={{ y: heroY, opacity: heroOpacity, scale: heroScale }}
      >
        <div className={styles.logoContainer}>
          <motion.div
            className={styles.newsText}
            initial={{ opacity: 0, x: -50, scale: 1 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ 
              duration: 0.4,
              delay: 0.2, 
              ease: [0.68, -0.55, 0.265, 1.55]
            }}
          >
            <motion.h1 className={styles.newsTitle}>
              <motion.span 
                className={styles.newsLetters}
                animate={{
                  color: ["#5A52CC", "#5A52CC", "#7872E0"]
                }}
                transition={{
                  duration: 1,
                  delay: 2.0,
                  ease: "easeInOut"
                }}
              >
                new
              </motion.span>
              <motion.span 
                className={styles.sLetter}
                animate={{
                  color: ["#5A52CC", "#5A52CC", "#7872E0"]
                }}
                transition={{
                  duration: 1,
                  delay: 2.0,
                  ease: "easeInOut"
                }}
              >
                s
              </motion.span>
            </motion.h1>
          </motion.div>
          
          <motion.div
            className={styles.peakingText}
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "auto" }}
            transition={{ 
              duration: 0.8, 
              delay: 1.2,
              ease: [0.43, 0.13, 0.23, 0.96]
            }}
          >
            <motion.h1 
              className={styles.peakingTitle}
              animate={{
                color: ["#5A52CC", "#5A52CC"]
              }}
            >
              <span style={{fontStyle: 'italic'}}>P</span>eak!ng
            </motion.h1>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 2.2 }}
        >
          <Text size="2xl" color="secondary" align="center" className={styles.subtitle}>
            최신 뉴스로 가볍게 시작하는 스피킹
          </Text>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 3.2 }}
          className={styles.scrollHint}
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className={styles.scrollArrow}
          >
            ↓
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Floating Words Background */}
      <div className={styles.floatingWordsContainer}>
        <FloatingWord word="AI" delay={0} />
        <FloatingWord word="Climate" delay={1} />
        <FloatingWord word="Economy" delay={2} />
        <FloatingWord word="Tech" delay={3} />
        <FloatingWord word="Global" delay={4} />
        <FloatingWord word="Innovation" delay={5} />
      </div>
    </section>
  );
}

export default HeroSection;