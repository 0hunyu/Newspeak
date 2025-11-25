import { motion } from 'framer-motion';
import { CategoryCardProps } from './CategoryCard.types.ts';
import styles from './CategoryCard.module.scss';

function CategoryCard({
  category,
  index,
  transforms,
  finalPosition,
  isInView,
  totalCards,
  onHover,
  onClick
}: CategoryCardProps) {
  return (
    <motion.div
      className={styles.categoryCard}
      style={{
        x: transforms.deckX,
        y: transforms.deckY,
        rotate: transforms.deckRotate,
        zIndex: totalCards - index,
      }}
      initial={{ opacity: 0 }}
      animate={isInView ? { opacity: 1 } : { opacity: 0 }}
      transition={{
        delay: index * 0.05,
        duration: 0.3
      }}
      whileHover={{
        scale: 1,
        translateX: Math.sin((finalPosition.rotate * Math.PI) / 180) * 120,
        translateY: -Math.cos((finalPosition.rotate * Math.PI) / 180) * 120,
        transition: { duration: 0.15, ease: "easeOut" }
      }}
      onHoverStart={() => onHover?.(index)}
      onClick={() => onClick?.(category)}
    >
      <div className={styles.categoryIcon}>
        <img src={category.logo} alt={category.name} />
      </div>
      <div className={styles.categoryName}>{category.name}</div>
      <div className={styles.categoryKeywords}>
        {category.keywords.map((keyword: string, index: number) => (
          <span key={index} className={styles.keyword} style={{ color: category.color }}>
            {keyword}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

export default CategoryCard;