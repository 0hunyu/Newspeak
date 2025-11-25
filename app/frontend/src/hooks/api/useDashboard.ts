import { dashboardApi } from '@/services/api/dashboard/dashboardApi';
import { DashboardData } from '@/types/api';
import { useCallback, useState, useEffect } from 'react';
import dashboardMockData from '@assets/data/dashboardMockData.json';
import { useDevice } from '../useDevice';

export const useDashboard = () => {
  const device = useDevice();

  const DASHBOARD_COLORS = {
    primary: '#7367F6',

  };
  const [dashboardData, setDashboardData] = useState<DashboardData>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [chartData, setChartData] = useState<any>({
    gress: { series: [], options: {}, type: "heatmap", title: "로딩 중...", isSquare: true },
    ipa: { series: [], options: {}, type: "candlestick", title: "로딩 중..." },
    score: { series: [], options: {}, type: "line", title: "로딩 중..." },
    category: { series: [], options: {}, type: "radar", title: "로딩 중..." },
    avgs: { }
  });

  useEffect(()=>{
    setChartData({
      gress: {
        series: dashboardData?.learningDates ? [
          { name: "1w", data: dashboardData?.learningDates.count.slice(0, 7) || [] },
          { name: "2w", data: dashboardData?.learningDates.count.slice(7, 14) || [] },
          { name: "3w", data: dashboardData?.learningDates.count.slice(14, 21) || [] },
          { name: "4w", data: dashboardData?.learningDates.count.slice(21, 28) || [] },
          { name: "5w", data: dashboardData?.learningDates.count.slice(28, 35) || [] },
          { name: "6w", data: dashboardData?.learningDates.count.slice(35, 42) || [] },
        ].reverse() : null,
        options: {
          chart: { 
            id: "heatmap",
            toolbar: { show: false },
          },
          dataLabels: { enabled: false },
          xaxis: {
            categories: ["S", "M", "T", "W", "T", "F", "S"],
            axisTicks: { show: false },
            tooltip: { enabled: false },
            labels: { show: device == 'desktop' },
          },
          yaxis: {
            labels: { show: device == 'desktop' },
          },
          plotOptions: {
            heatmap: {
              radius: 3,
              colorScale: {
                ranges: [
                  { from: -1, to: -1, color: '#d9d5fd'},
                  { from: 0, to: 0, color: '#b8b2f7'},
                ],
              },
            },
          },
          tooltip: {
            custom: ({seriesIndex, dataPointIndex}: {seriesIndex: number; dataPointIndex: number;}) => {
              const overallIndex = dataPointIndex + (6 - 1 - seriesIndex) * 7;
              const date = dashboardData?.learningDates.date[overallIndex] || '';
              const count = dashboardData?.learningDates.count[overallIndex];
              return count != -1 ?`
                <div style="padding: 8px;">
                  <strong>${date}</strong><br/>
                  학습 횟수: ${count}
                </div>
              ` : ``;
            }
          },
          colors: [DASHBOARD_COLORS.primary],
          legend: { show: false },
        },
        type: "heatmap",
        title: `${new Date().getMonth() + 1}월 학습 기록`,
        isSquare: true
      },
      ipa: {
        series: dashboardData?.ipaScores.length != 0 ? [
          {
            name: "IPA Scores",
            data: dashboardData?.ipaScores.map(item => ({
              x: item.ipa,
              y: item.minScore != -1
                ? item.minScore == item.maxScore ? [Number(item.minScore.toFixed(0))-1, Number(item.maxScore.toFixed(0))+1, Number(item.minScore.toFixed(0))-1, Number(item.maxScore.toFixed(0))+1]
                : [Number(item.minScore.toFixed(0)), Number(item.maxScore.toFixed(0)), Number(item.minScore.toFixed(0)), Number(item.maxScore.toFixed(0))] 
                : [],
            })) || []
          }
        ] : null,
        options: {
          chart: { 
            id: "candlestick",
            toolbar: { show: false },
          },
          xaxis: {
            categories: dashboardData?.ipaScores.map(item => item.ipa) || [],
            tooltip: { enabled: false },
            axisTicks: { show: false },
            labels: { show: device == 'desktop' },
          },
          yaxis: {
            labels: { show: device == 'desktop' },
          },
          plotOptions: {
            bar: {
              columnWidth: '50%',
            },
            candlestick: {
              colors: {
                upward: DASHBOARD_COLORS.primary,
                downward: DASHBOARD_COLORS.primary
              }
            }
          },
          tooltip: {
            custom: ({seriesIndex, dataPointIndex, w}: {seriesIndex: number; dataPointIndex: number; w: any}) => {
              const data = w.globals.initialSeries[seriesIndex].data[dataPointIndex];
              const minScore = data.y[0];
              const maxScore = data.y[1];
  
              return minScore
              ? maxScore == maxScore? `
                <div style="padding: 8px;">
                  <strong>${data.x}</strong><br/>
                  최소점수: ${minScore+1}<br/>
                  최대점수: ${maxScore-1}
                </div>
              ` : `
                <div style="padding: 8px;">
                  <strong>${data.x}</strong><br/>
                  최소점수: ${minScore}<br/>
                  최대점수: ${maxScore}
                </div>
              ` : `
                <div style="padding: 8px;">
                  <strong>${data.x}</strong><br/>
                  학습 데이터가 없습니다.
                </div>
              `;
            }
          }
        },
        type: "candlestick",
        title: "발음 점수"
      },
      score: {
        series: dashboardData?.recentTotalScores.length != 0 ? [{ name: "총점", data: dashboardData?.recentTotalScores.map(item => Number(item.score.toFixed(0))) || [] }] : null,
        options: {
          chart: { 
            id: "line",
            toolbar: { show: false },
          },
          colors: [DASHBOARD_COLORS.primary],
          stroke: { width: 3 },
          xaxis: {
            categories: dashboardData?.recentTotalScores.map(item => item.date) || [],
            tooltip: { enabled: false },
            labels: { show: false },
            axisTicks: { show: false },
          },
          yaxis: {
            labels: { show: device == 'desktop' || device == 'mobile' },
          },
        },
        type: "line",
        title: "종합 점수"
      },
      category: {
        series: dashboardData?.newsCategoryScores.length != 0 ? [{ name: "카테고리별 점수", data: dashboardData?.newsCategoryScores.map(item => item.score) || [] }] : null,
        options: {
          chart: { 
            id: "radar",
            toolbar: { show: false },
          },
          colors: [DASHBOARD_COLORS.primary],
          xaxis: {
            categories: dashboardData?.newsCategoryScores.map(item => item.category) || [],
            labels: { show: false }
          }
        },
        type: "radar",
        title: "카테고리 선호도"
      },
      avgs: {
        data: dashboardData?.avgScores.contextCheckAvgScore ? {
          "발음": Number(dashboardData?.avgScores.phonemesAvgScore.toFixed(2)) || 0,
          "문법": Number(dashboardData?.avgScores.grammarAvgScore.toFixed(2)) || 0,
          "맥락": Number(dashboardData?.avgScores.contextCheckAvgScore.toFixed(2)) || 0,
          "키워드": Number(dashboardData?.avgScores.keywordUsageAvgScore.toFixed(2)) || 0
        } : null,
        title: "평균 점수",
        type: "radialBar"
      }
    });
  },[dashboardData]);

  const fetchDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await dashboardApi.getStatistics();
      if (response.data) {
        setDashboardData(response.data);
      } else {
        throw new Error(response.message || '대시보드 데이터를 불러올 수 없습니다.');
      }
      // setDashboardData(dashboardMockData);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '대시보드 데이터를 불러올 수 없습니다.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    dashboardData,
    isLoading,
    error,
    fetchDashboard,
    chartData,
    colors: DASHBOARD_COLORS
  };
};