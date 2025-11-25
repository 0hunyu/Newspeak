import { useRef } from 'react';
import { motion, MotionValue, useTransform, useInView } from 'framer-motion';
import Text from '@/components/atoms/Text';
import { newsArticles } from '../../data/homePageData';
import styles from './SolutionSection.module.scss';

interface SolutionSectionProps {
  scrollProgress: MotionValue<number>;
}

function SolutionSection({ scrollProgress }: SolutionSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: false, amount: 0.2 });


  const sectionProgress = useTransform(scrollProgress, [0.3, 0.5], [0, 1]);

  const highlightKeywords = (title: string, keywords: string[]) => {
    let highlightedTitle = title;
    keywords.forEach(keyword => {
      highlightedTitle = highlightedTitle.replace(
        new RegExp(keyword, 'gi'),
        `<span class="${styles.highlightKeyword}">${keyword}</span>`
      );
    });
    return highlightedTitle;
  };

  return (
    <section id="section-3" className={styles.solutionSection}>
      <div ref={ref} className={styles.solutionContainer}>
        {/* Floating news articles */}
        <div className={styles.floatingNewsContainer}>
          {newsArticles.map((article, index) => (
            <motion.div
              key={index}
              className={`${styles.newsCard} ${styles[`newsCard${index + 1}`]}`}
              style={{
                rotate: article.position.rotate
              }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={isInView ? {
                opacity: 0.9,
                scale: 1
              } : {
                opacity: 0,
                scale: 0.8
              }}
              transition={{
                delay: index * 0.2,
                duration: 0.8,
                ease: "easeOut"
              }}
            >
              <div
                className={styles.newsTitle}
                dangerouslySetInnerHTML={{
                  __html: highlightKeywords(article.title, article.keywords)
                }}
              />
            </motion.div>
          ))}
        </div>

        {/* Main content */}
        <motion.div
          className={styles.solutionContent}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <motion.div style={{ opacity: useTransform(sectionProgress, [0, 1], [0.7, 1]) }}>
            <Text as="h2" size="4xl" weight="bold" align="center">
              최신 뉴스 속<br />
              핫한 키워드로 시작하는 프리토킹
            </Text>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <Text size="lg" align="center">
              최신 뉴스에서 추출한 키워드로<br />
              나의 생각을 자유롭게 표현해보세요
            </Text>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default SolutionSection;