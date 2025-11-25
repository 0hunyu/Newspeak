import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Card from '@/components/atoms/Card';
import { DashboardCardProps } from '@/types/components';
import styles from './DashboardCard.module.scss';
import Chart from "react-apexcharts";
import { useDevice } from '@/hooks/useDevice';

function DashboardCard({
  data,
  className,
  onClick,
}: DashboardCardProps) {
  const device = useDevice();
  const chartRef = useRef<HTMLDivElement>(null);
  const [chartSize, setChartSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0
  });

  const [scale, setScale] = useState<number>(1);
  useEffect(()=>{
    setScale(device == 'desktop' ? 1 : 1.3);
  },[device]);

  useLayoutEffect(() => {
    requestAnimationFrame(() => {
      if (chartRef.current){
        const width = chartRef.current.offsetWidth;
        const height = chartRef.current.offsetHeight *scale;
        setChartSize({
          width: (data?.isSquare && width > height) ? height : width,
          height: height
        });
      }
    });
  }, [data?.isSquare, scale]);

  return (
    <Card
      variant="glass"
      className={` ${className || ''} ${styles.dashboardCard}`}
      onClick={onClick}
    >
      <div className={styles.title}>{data?.title}</div>
      <div className={styles.chart} ref={chartRef}>
        {data?.series != null
         ? <Chart
           options={data?.options}
           series={data?.series}
           type={data?.type}
           width={chartSize.width}
           height={chartSize.height}
         />
         : <div>No Data</div>
        }
      </div>
    </Card>
  );
}

export default DashboardCard;