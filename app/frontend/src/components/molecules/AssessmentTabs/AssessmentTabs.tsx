import { useState } from 'react';
import Text from '@/components/atoms/Text';
import AssessmentDetail from '@/components/molecules/AssessmentDetail';
import WordAnalysisDisplay from '@/components/molecules/WordAnalysisDisplay';
import { getScoreClass } from '@/utils/scoreUtils';
import { TabType, AssessmentTabsProps } from './AssessmentTabs.types';
import styles from './AssessmentTabs.module.scss';

function AssessmentTabs({
  overallScore,
  wordAnalysis,
  grammarCheck,
  contextCheck,
  wordUsage,
  feedback,
  referenceAnswer
}: AssessmentTabsProps) {
  const [activeTab, setActiveTab] = useState<TabType>('pronunciation');

  const getScoreClassWithStyles = (score: number) => {
    const baseClass = getScoreClass(score);
    return styles[baseClass];
  };

  const tabs = [
    {
      id: 'pronunciation' as TabType,
      label: '발음분석',
      score: overallScore || 0
    },
    {
      id: 'grammar' as TabType,
      label: '문법',
      score: grammarCheck?.score || 0
    },
    {
      id: 'context' as TabType,
      label: '문맥',
      score: contextCheck?.score || 0
    },
    {
      id: 'wordUsage' as TabType,
      label: '단어 사용률',
      score: wordUsage?.usage_rate || 0
    },
    {
      id: 'feedback' as TabType,
      label: 'AI 피드백',
      score: overallScore || 0
    }
  ];

  return (
    <div className={styles.container}>
      <div className={styles.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`${styles.tab} ${activeTab === tab.id ? styles.active : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <div className={styles.tabContent}>
              <Text size="sm" weight="medium">{tab.label}</Text>
              <Text size="sm" weight="bold" className={`${styles.score} ${getScoreClassWithStyles(tab.score)}`}>
                {tab.score.toFixed(1)}점
              </Text>
            </div>
          </button>
        ))}
      </div>

      <div className={styles.tabContentArea}>
        {activeTab === 'pronunciation' ? (
          <WordAnalysisDisplay wordAnalysis={wordAnalysis || []} />
        ) : (
          <AssessmentDetail
            type={activeTab as 'grammar' | 'context' | 'wordUsage' | 'feedback'}
            grammar={grammarCheck}
            context={contextCheck}
            wordUsage={wordUsage}
            feedback={feedback}
            referenceAnswer={referenceAnswer?.content}
          />
        )}
      </div>
    </div>
  );
}

export default AssessmentTabs;