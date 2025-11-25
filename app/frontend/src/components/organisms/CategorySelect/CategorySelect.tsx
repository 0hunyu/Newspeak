import { useEffect, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CategoryCard from '@/components/molecules/CategoryCard';
import CardDeck from '@/components/organisms/CardDeck';
import Button from '@/components/atoms/Button';
import Text from '@/components/atoms/Text';
import { useLearning } from '@/hooks/api/useLearning';
import { Category } from '@/types';
import styles from './CategorySelect.module.scss';

function CategorySelect() {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const {
    categories,
    currentSession,
    isLoading,
    error,
    fetchCategories,
    selectCategory
  } = useLearning();

  useEffect(() => {
    if (!categories || categories.length === 0) {
      fetchCategories();
    }
  }, [categories]);

  // 카테고리가 로드되면 선택된 카테고리의 인덱스로 이동
  useEffect(() => {
    if (categories && currentSession.selectedCategory) {
      const selectedIndex = categories.findIndex(
        cat => cat.code === currentSession.selectedCategory?.code
      );
      if (selectedIndex !== -1) {
        setCurrentIndex(selectedIndex);
      }
    }
  }, [categories, currentSession.selectedCategory]);

  const handleCategorySelect = useCallback((category: Category) => {
    selectCategory(category);
  }, [selectCategory]);

  const handleIndexChange = useCallback((newIndex: number) => {
    if (categories && categories[newIndex]) {
      handleCategorySelect(categories[newIndex]);
      setCurrentIndex(newIndex);
    }
  }, [categories, handleCategorySelect]);

  const renderCategoryCard = useCallback((category: Category, _index: number, _isCurrentCard: boolean) => (
    <CategoryCard
      code={category.code}
      name={category.name}
      isSelected={currentSession.selectedCategory?.code === category.code}
      onClick={() => handleCategorySelect(category)}
    />
  ), [currentSession.selectedCategory, handleCategorySelect]);

  const handleNext = () => {
    if (currentSession.selectedCategory) {
      navigate(`/learning/category/${currentSession.selectedCategory.code}/keyword`);
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  return (
    <div className={styles.container}>
      {isLoading ? (
        <div className={styles.loadingContainer}>
          <Text size="lg" color="secondary">카테고리를 불러오는 중...</Text>
        </div>
      ) : error ? (
        <div className={styles.errorContainer}>
          <Text size="lg" color="error">오류: {error}</Text>
          <Button 
            variant="secondary" 
            size="medium"
            onClick={() => fetchCategories()}
          >
            다시 시도
          </Button>
        </div>
      ) : (
        <div className={styles.categoryDeck}>
          <CardDeck
            items={categories || []}
            renderCard={renderCategoryCard}
            initialIndex={currentIndex}
            onIndexChange={handleIndexChange}
            emptyMessage="선택할 카테고리가 없습니다."
          />
        </div>
      )}

      <div className={styles.buttonGroup}>
        <Button 
          variant="secondary" 
          size="medium"
          onClick={handleBack}
        >
          뒤로가기
        </Button>
        <Button 
          size="medium"
          onClick={handleNext}
          disabled={!currentSession.selectedCategory}
        >
          다음 단계
        </Button>
      </div>
    </div>
  );
}

export default CategorySelect;