import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '@/components/atoms/Card';
import Button from '@/components/atoms/Button';
import Text from '@/components/atoms/Text';
import { useLearning } from '@/hooks/api/useLearning';
import { useRouteValidation } from '@/hooks/useRouteValidation';
import { Difficulty } from '@/types';
import { LEARNING_CONFIG } from '@/constants/appConfig';
import styles from './DifficultySettings.module.scss';

function DifficultySettings() {
  const navigate = useNavigate();
  const { categoryId, keywordId } = useParams<{
    categoryId: string;
    keywordId: string;
  }>();
  
  useRouteValidation(['categoryId', 'keywordId']);
  const {
    categories,
    keywords,
    currentSession,
    isLoading,
    setDifficulty,
    fetchCategories,
    fetchKeywords,
    selectCategory,
    selectKeyword,
    fetchLearningWords
  } = useLearning();

  // URL 파라미터에서 상태 복원
  useEffect(() => {
    if (categoryId && keywordId) {
      // 카테고리 목록이 없으면 먼저 불러오기
      if (!categories || categories.length === 0) {
        fetchCategories();
      } else {
        // 카테고리 설정
        const category = categories.find(c => c.code === categoryId);
        if (category && currentSession.selectedCategory?.code !== categoryId) {
          selectCategory(category);
        }
        
        // 키워드 설정
        if (currentSession.selectedKeyword !== keywordId) {
          selectKeyword(keywordId);
        }
        
        // 키워드 목록이 비어있고 카테고리가 설정되어 있으면 키워드 불러오기
        if (keywords.length === 0 && category) {
          fetchKeywords(category);
        }
      }
    }
  }, [categoryId, keywordId, categories, keywords, currentSession.selectedCategory?.code, currentSession.selectedKeyword, fetchCategories, fetchKeywords, selectCategory, selectKeyword]);
  
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(LEARNING_CONFIG.DIFFICULTY_LEVELS[0]);
  const [wordCount, setWordCount] = useState<number>(LEARNING_CONFIG.MIN_WORD_COUNT);

  const difficulties = LEARNING_CONFIG.DIFFICULTY_LEVELS.map(level => ({
    id: level,
    name: level === 'low' ? '초급' : level === 'medium' ? '중급' : '고급',
    description: level === 'low' 
      ? '선택한 키워드와 가장 관련있는 단어들로 시작합니다'
      : level === 'medium'
      ? '선택한 카테고리 내에서 등장하는 단어들로 시작합니다'
      : '선택한 키워드와 관련이 적은 단어들이 등장할 수 있습니다'
  }));

  const handleWordCountSelect = (count: number) => {
    setWordCount(count);
  };

  const handleDifficultyChange = (diff: Difficulty) => {
    setSelectedDifficulty(diff);
  };

  const handleStart = async () => {
    if (!categoryId || !keywordId) return;
    
    setDifficulty(selectedDifficulty, wordCount);

    await fetchLearningWords({
      category: currentSession.selectedCategory!.code,
      subCategory: currentSession.selectedKeyword!,
      difficulty: selectedDifficulty,
      count: wordCount * 2
    });

    // 학습 단어 조회 성공 후 sentence 페이지로 이동
    navigate(`/learning/category/${categoryId}/keyword/${keywordId}/difficulty/${selectedDifficulty}/sentence`);
  };

  const handleBack = () => {
    if (categoryId) {
      navigate(`/learning/category/${categoryId}/keyword`);
    }
  };

  if (!currentSession.selectedCategory || !currentSession.selectedKeyword) {
    return null;
  }

  return (
    <div className={styles.container}>
      <Card variant="glass" className={styles.settingsCard}>
        <div className={styles.header}>
          <div className={styles.breadcrumb}>
            <Text size="xl" weight="bold" align="center">
              {currentSession.selectedCategory?.name} &gt; {currentSession.selectedKeyword}
            </Text>
          </div>
        </div>

        <div className={styles.main}>
          <div className={styles.settingGroup}>
            <Text size="base" weight="semibold">난이도 선택</Text>
            <div className={styles.difficultyGrid}>
              {difficulties.map((d) => (
                <div
                  key={d.id}
                  className={[
                    styles.difficultyOption,
                    selectedDifficulty === d.id && styles.selected
                  ].filter(Boolean).join(' ')}
                  onClick={() => handleDifficultyChange(d.id as Difficulty)}
                >
                  <Text 
                    size="base" 
                    weight="semibold"
                    color={selectedDifficulty === d.id ? "white" : "default"}
                    align="center"
                  >
                    {d.name}
                  </Text>
                  <div className={styles.tooltip}>
                    <Text size="sm" color="secondary" align="center">
                      {d.description}
                    </Text>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.settingGroup}>
            <Text size="base" weight="semibold">단어 개수 선택</Text>
            <div className={styles.wordCountGrid}>
              {[1, 2, 3, 4, 5, 6].map((count) => (
                <button
                  key={count}
                  className={[
                    styles.wordCountOption,
                    wordCount === count && styles.selected
                  ].filter(Boolean).join(' ')}
                  onClick={() => handleWordCountSelect(count)}
                >
                  <Text 
                    size="base" 
                    weight="semibold"
                    color={wordCount === count ? "white" : "default"}
                    align="center"
                  >
                    {count}개
                  </Text>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.footer}>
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
              onClick={handleStart}
              disabled={isLoading}
            >
              {isLoading ? '단어 뭉치 생성 중...' : '학습 시작'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default DifficultySettings;