import { useRef } from 'react';
import { motion, useTransform, useInView } from 'framer-motion';
import Text from '@/components/atoms/Text';
import { categories } from '@/components/pages/HomePage/data/homePageData';
import { CategoryCardGrid } from './components';
import { CategorySectionProps } from './CategorySection.types';
import styles from './CategorySection.module.scss';

function CategorySection({ scrollProgress }: CategorySectionProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, amount: 0.2 });


  const sectionProgress = useTransform(scrollProgress, [0.25, 0.45], [0, 1]);
  const deckProgress = useTransform(scrollProgress, [0.25, 0.50], [0, 1]);

  return (
    <section id="section-4" className={styles.categorySection}>
      {/* Header content at top */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        transition={{ duration: 0.8 }}
        className={styles.categoryHeader}
      >
        <motion.div style={{ opacity: useTransform(sectionProgress, [0, 1], [0.7, 1]) }}>
          <Text as="h2" size="4xl" weight="bold" align="center">
            관심있는 카테고리를 선택하고<br />
            핫한 최신 키워드에 대해 말해보세요
          </Text>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <Text size="lg" align="center">
            선택한 카테고리의 최신 뉴스에서<br />
            트렌드 키워드를 자동 추출하여 제공합니다
          </Text>
        </motion.div>
      </motion.div>

      <div ref={ref} className={styles.categoryContainer}>
        <CategoryCardGrid
          categories={categories}
          deckProgress={deckProgress}
          isInView={isInView}
        />
      </div>
    </section>
  );
}

export default CategorySection;