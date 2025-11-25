import { Outlet } from 'react-router-dom';
import MainLayout from '@/components/templates/MainLayout';
import LearningProgressMenu from './components/LearningProgressMenu';
import { useRouteValidation } from '@/hooks/useRouteValidation';
import styles from './LearningPage.module.scss';

function LearningPage() {
  const { stepInfos, progressPercentage } = useRouteValidation();

  return (
    <MainLayout>
      <div className={styles.learningContainer}>
        <div className={styles.progressSection}>
          <LearningProgressMenu 
            stepInfos={stepInfos} 
            progressPercentage={progressPercentage}
          />
        </div>
        <div className={styles.contentSection}>
          <Outlet />
        </div>
      </div>
    </MainLayout>
  );
}

export default LearningPage;