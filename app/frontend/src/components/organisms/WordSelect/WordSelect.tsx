import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import WordCard from '@/components/molecules/WordCard';
import Button from '@/components/atoms/Button';
import Text from '@/components/atoms/Text';
import { useLearning } from '@/hooks/api/useLearning';
import { useRouteValidation } from '@/hooks/useRouteValidation';
import WordCloud from './WordCloud';
import styles from './WordSelect.module.scss';

function WordSelect() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useRouteValidation(['categoryId']);
  
  const {
    categories,
    keywords,
    keywordsWithCount,
    currentSession,
    isLoading,
    error,
    fetchCategories,
    fetchKeywords,
    selectCategory,
    selectKeyword
  } = useLearning();

  useEffect(() => {
    if (categoryId) {
      if (!categories || categories.length === 0) {
        fetchCategories();
      } else {
        const category = categories.find(c => c.code === categoryId);
        if (category && currentSession.selectedCategory?.code !== categoryId) {
          selectCategory(category);
        }
      }
    }
  }, [categoryId, categories, currentSession.selectedCategory?.code, fetchCategories, selectCategory]);

  useEffect(() => {
    if (currentSession.selectedCategory && keywords.length === 0 && !isLoading) {
      fetchKeywords(currentSession.selectedCategory);
    }
  }, [currentSession.selectedCategory, keywords.length, isLoading, fetchKeywords]);

  const handleResize = useCallback(() => {
    setIsMobile(window.innerWidth < 768);
  }, []);

  useEffect(() => {
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [handleResize]);

  const handleWordSelect = (word: string) => {
    const newWord: string | null = currentSession.selectedKeyword === word ? null : word;
    selectKeyword(newWord);
  };

  const handleNext = () => {
    if (currentSession.selectedKeyword && categoryId) {
      navigate(`/learning/category/${categoryId}/keyword/${currentSession.selectedKeyword}/difficulty`);
    }
  };

  const handleBack = () => {
    navigate('/learning/category');
  };

  // 카테고리가 선택되지 않았으면 렌더링하지 않음
  if (!currentSession.selectedCategory) {
    return null;
  }

  return (
    <div className={styles.container}>
      {isLoading ? (
        <div className={styles.loadingContainer}>
          <Text size="lg" color="secondary">키워드를 불러오는 중...</Text>
        </div>
      ) : error ? (
        <div className={styles.errorContainer}>
          <Text size="lg" color="error">오류: {error}</Text>
          <Button 
            variant="secondary" 
            size="medium"
            onClick={() => fetchKeywords(currentSession.selectedCategory!)}
          >
            다시 시도
          </Button>
        </div>
      ) : (
        <>
          {!isMobile && keywordsWithCount.length > 0 ? (
            <div className={styles.wordCloudContainer}>
              <WordCloud
                keywords={keywordsWithCount}
                selectedKeyword={currentSession.selectedKeyword}
                onKeywordSelect={handleWordSelect}
              />
            </div>
          ) : (
            <div className={styles.wordGrid}>
              {(keywords || []).slice(0, 28).map((word) => (
                <WordCard
                  key={word}
                  word={word}
                  isSelected={currentSession.selectedKeyword === word}
                  onClick={() => handleWordSelect(word)}
                />
              ))}
            </div>
          )}
        </>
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
          disabled={!currentSession.selectedKeyword}
        >
          다음 단계
        </Button>
      </div>
    </div>
  );
}

export default WordSelect;