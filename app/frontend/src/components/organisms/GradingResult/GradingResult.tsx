import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import Card from '@/components/atoms/Card';
import Button from '@/components/atoms/Button';
import Text from '@/components/atoms/Text';
import AssessmentTabs from '@/components/molecules/AssessmentTabs';
import { useLearning } from '@/hooks/api/useLearning';
import { useRouteValidation } from '@/hooks/useRouteValidation';
import { useNavigationBlock } from '@/hooks/useNavigationBlock';
import { setLearningInProgress } from '@/store/slices/learningSlice';
import { Difficulty } from '@/types';
import styles from './GradingResult.module.scss';

function GradingResult() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { categoryId, keywordId, difficultyLevel } = useParams<{
    categoryId: string;
    keywordId: string;
    difficultyLevel: string;
  }>();
  
  useRouteValidation(['categoryId', 'keywordId', 'difficultyLevel']);
  
  // 네비게이션 가드 사용
  useNavigationBlock({ 
    when: true,
    message: '결과를 확인하지 않고 페이지를 떠나시겠습니까?'
  });
  const {
    categories,
    keywords,
    currentSession,
    gradingResult,
    fetchCategories,
    fetchKeywords,
    selectCategory,
    selectKeyword,
    setDifficulty
  } = useLearning();

  // 컴포넌트 마운트 시 학습 진행 상태 설정
  useEffect(() => {
    dispatch(setLearningInProgress(true));
    
    return () => {
      dispatch(setLearningInProgress(false));
    };
  }, [dispatch]);

  // URL 파라미터에서 상태 복원
  useEffect(() => {
    if (categoryId && keywordId && difficultyLevel) {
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
        
        // 난이도 설정
        if (currentSession.difficulty !== difficultyLevel) {
          setDifficulty(difficultyLevel as Difficulty, currentSession.wordCount || 5);
        }
        
        // 키워드 목록이 비어있고 카테고리가 설정되어 있으면 키워드 불러오기
        if (keywords.length === 0 && category) {
          fetchKeywords(category);
        }
      }
    }
  }, [categoryId, keywordId, difficultyLevel, categories, keywords, currentSession.selectedCategory?.code, currentSession.selectedKeyword, currentSession.difficulty, currentSession.wordCount, fetchCategories, fetchKeywords, selectCategory, selectKeyword, setDifficulty]);

  const handleReRecord = () => {
    if (categoryId && keywordId && difficultyLevel) {
      navigate(`/learning/category/${categoryId}/keyword/${keywordId}/difficulty/${difficultyLevel}/sentence`);
    }
  };

  const handleFinishLearning = () => {
    dispatch(setLearningInProgress(false));
    navigate('/');
  };

  // 평가 결과가 없으면 로딩 또는 에러 표시
  if (!gradingResult) {
    return (
      <div className={styles.container}>
        <Card variant="glass" className={styles.mainCard}>
          <Text size="lg" color="secondary">
            평가 결과를 불러오는 중...
          </Text>
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <Card variant="glass" className={styles.mainCard}>
        {/* 평가 결과 탭 영역 */}
        <AssessmentTabs
          overallScore={gradingResult.overall_score}
          wordAnalysis={gradingResult.word_analysis}
          grammarCheck={gradingResult.grammar_check}
          contextCheck={gradingResult.context_check}
          wordUsage={gradingResult.word_usage}
          feedback={gradingResult.feedback}
          referenceAnswer={gradingResult.reference_answer}
        />

        {/* 버튼 영역 */}
        <div className={styles.actionButtons}>
          <Button
            variant="secondary"
            size="medium"
            onClick={handleReRecord}
          >
            다시 녹음
          </Button>
          
          <Button
            variant="primary"
            size="medium"
            onClick={handleFinishLearning}
          >
            학습 종료
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default GradingResult;