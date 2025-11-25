import { useEffect } from 'react';
import Button from '@/components/atoms/Button';
import Text from '@/components/atoms/Text';
import { useDashboard } from '@/hooks/api/useDashboard';
import styles from './DashboardSelect.module.scss';
import DashboardAvgsCard from '@/components/molecules/DashboardCard/DashboardAvgsCard';
import DashboardCard from '@/components/molecules/DashboardCard';

function DashboardSelect() {
  const {
    isLoading,
    error,
    chartData,
    fetchDashboard
  } = useDashboard();

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleDashboardClick = (id: string) => {
    console.log('Dashboard clicked:', id);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        {/* <Text as="h1" size="4xl" weight="bold" className={styles.headerTitle}>
          대시보드
        </Text> */}
        <Text size="lg" color="secondary" className={styles.headerSubtitle}>
          학습 현황과 진도를 확인해보세요
        </Text>
      </div>

      {isLoading ? (
        <div className={styles.loadingContainer}>
          <Text size="lg" color="secondary">대시보드 데이터를 불러오는 중...</Text>
        </div>
      ) : error ? (
        <div className={styles.errorContainer}>
          <Text size="lg" color="error">오류: {error}</Text>
          <Button
            variant="secondary"
            size="medium"
            onClick={() => fetchDashboard()}
          >
            다시 시도
          </Button>
        </div>
      ) : (
        <div className={styles.dashboardGrid}>
          <DashboardCard data={chartData.gress} className={styles['grid-gress']} onClick={()=>handleDashboardClick("gress")}/>
          <DashboardCard data={chartData.category} className={styles['grid-cate']} onClick={()=>handleDashboardClick("category")}/>
          <DashboardAvgsCard data={chartData.avgs} className={styles['grid-avgs']} onClick={()=>handleDashboardClick("avgs")}/>
          <DashboardCard data={chartData.ipa} className={styles['grid-ipa']} onClick={()=>handleDashboardClick("ipa")}/>
          <DashboardCard data={chartData.score} className={styles['grid-score']} onClick={()=>handleDashboardClick("Score")}/>
        </div>
      )}
    </div>
  );
}

export default DashboardSelect;