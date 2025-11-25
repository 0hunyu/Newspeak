import Card from '@/components/atoms/Card';
import Text from '@/components/atoms/Text';
import { CategoryCardProps } from './CategoryCard.types';
import styles from './CategoryCard.module.scss';

// 카테고리 CODE와 이미지 파일명 매핑
const categoryImageMap: Record<string, string> = {
  POLITICS: 'category-politics.jpg',
  BUSINESS: 'category-business.jpeg',
  SOCIETY: 'category-world.jpg',
  CULTURE: 'category-entertainment.jpg',
  WORLD: 'category-world.jpg',
  SPORTS: 'category-sports.jpg',
  TECHNOLOGY: 'category-technology.jpeg',
  ENTERTAINMENT: 'category-entertainment.jpg'
};

function CategoryCard({ 
  code,
  name,
  isSelected = false,
  onClick 
}: CategoryCardProps) {
  const imageUrl = categoryImageMap[code] 
    ? `/images/news-category-images/${categoryImageMap[code]}`
    : null;

  return (
    <Card 
      variant={isSelected ? 'selected' : 'glass'}
      className={styles.categoryCard}
      onClick={onClick}
    >
      {imageUrl && (
        <div 
          className={`${styles.backgroundImage} ${isSelected ? styles.selected : ''}`}
          style={{ backgroundImage: `url(${imageUrl})` }}
        />
      )}
      <div className={styles.content}>
        <Text as="h1" size="lg" weight="bold" align="center" className={styles.codeText}>
          {code}
        </Text>
        <Text size="xs" color="secondary" align="center" className={styles.nameText}>
          {name}
        </Text>
      </div>
    </Card>
  );
}

export default CategoryCard;