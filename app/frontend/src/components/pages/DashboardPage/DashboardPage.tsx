import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '@/components/templates/MainLayout';
import DashboardSelect from '@/components/organisms/DashboardSelect';
import styles from './DashboardPage.module.scss';

type DashboardStep = 'dashboard-select';

function DashboardPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<DashboardStep>('dashboard-select');

  // 페이지 진입 시 첫 번째 단계로 설정
  useEffect(() => {
    if (!currentStep) {
      setCurrentStep('dashboard-select');
    }
  }, [currentStep]);

  const handleNext = () => {
    // 추후 더 많은 단계가 추가될 때 확장 가능
    navigate('/');
  };

  const handleBack = () => {
    // 첫 번째 단계에서 뒤로가기 시 홈으로
    navigate('/');
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'dashboard-select':
        return <DashboardSelect />;
      default:
        return <DashboardSelect />;
    }
  };

  return (
    <MainLayout>
      <div className={styles.dashboardContainer}>
        {renderCurrentStep()}
      </div>
    </MainLayout>
  );
}

export default DashboardPage;