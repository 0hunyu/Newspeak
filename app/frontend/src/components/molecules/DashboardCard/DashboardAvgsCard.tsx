import Card from '@/components/atoms/Card';
import { DashboardCardProps } from '@/types/components';
import styles from './DashboardCard.module.scss';
import Chart from "react-apexcharts";
import { useDashboard } from '@/hooks/api/useDashboard';
import { useDevice } from '@/hooks/useDevice';

function DashboardAvgsCard({
  data,
  className,
  onClick
}: DashboardCardProps) {
  const device = useDevice();
  const { colors } = useDashboard();

  return (
    <Card
      variant="glass"
      className={` ${className || ''} ${styles.dashboardCard}`}
      onClick={onClick}
    >
      <div className={styles.title}>{data?.title}</div>
        {data?.data != null
        ? <div className={styles.avgs}>
          {Object.entries(data?.data ?? {}).map(([label, value], index) => (
            <Chart
              key={label}
              options={{
                chart: { toolbar: { show: false } },
                plotOptions: {
                  radialBar: {
                    hollow: {
                      margin: 0,
                      size: "60%",
                    },
                    dataLabels: {
                      name: {
                        offsetY: device == 'desktop' ? 20 : device == 'tablet' ? 18 : 15,
                        color: colors.primary,
                        fontSize: device == 'desktop' ? "13px" : device == 'tablet' ? "10px" : "8px",
                        show: true
                      },
                      value: {
                        offsetY: device == 'desktop' ? -20 : device == 'tablet' ? -18 : -15,
                        color: colors.primary,
                        fontSize: device == 'desktop' ? "20px" : device == 'tablet' ? "15px" : "12px",
                        show: true,
                        formatter: (val: number) => `${val}`
                      }
                    }
                  }
                },
                labels: [label],
                legend: {
                  show: false,
                },
                stroke: {
                  lineCap: "round" as const,
                },
                colors: ["#a0ccfeff"],
                fill: {
                  type: "gradient",
                  gradient: {
                    shade: "dark",
                    type: "vertical",
                    gradientToColors: [colors.primary],
                    stops: [0, 100]
                  }
                },
              }}
              series={[value]}
              type={data?.type}
              width="130%"
            />
          ))}
        </div>
        : <div  className={styles.chart}>No Data</div>
      }
    </Card>
  );
}

export default DashboardAvgsCard;