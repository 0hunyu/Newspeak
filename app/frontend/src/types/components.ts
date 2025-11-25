export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}


export interface PageNavigationProps {
  onNext?: () => void;
  onBack?: () => void;
}

// Chart Data type
export interface ChartData {
  series: any[],
  options: any,
  type: "heatmap" | "radar" | "line" | "candlestick" | "radialBar",
  title: string,
  data: {String: number},
  isSquare: boolean
}
// DashboardCard Props
export interface DashboardCardProps {
  data?: ChartData;
  className?: string;
  onClick?: () => void;
}

export interface DashboardSelectProps {
  onNext?: () => void;
  onBack?: () => void;
}