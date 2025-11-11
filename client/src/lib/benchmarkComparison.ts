import { PerformanceData } from "./analytics";

export type BenchmarkIndex = "sp500" | "nasdaq100" | "dowjones";

export interface BenchmarkComparison {
  date: string;
  portfolioReturn: number;
  benchmarkReturn: number;
  outperformance: number;
}

export interface BenchmarkMetrics {
  portfolioYTD: number;
  benchmarkYTD: number;
  outperformance: number;
  volatilityDifference: number;
  sharpeComparison: number;
}

// Index configurations with mock historical returns
const INDEX_DATA = {
  sp500: {
    name: "S&P 500",
    returns: [0.5, 0.3, -0.8, -0.5, 1.0, 0.7, -0.3, 0.2, 0.9, 0.4, 0.6],
    volatility: 1.2,
    color: "#ef4444",
  },
  nasdaq100: {
    name: "Nasdaq-100",
    returns: [0.8, 0.6, -0.5, -0.2, 1.3, 1.0, 0.0, 0.5, 1.2, 0.7, 0.9],
    volatility: 1.5,
    color: "#3b82f6",
  },
  dowjones: {
    name: "Dow Jones",
    returns: [0.3, 0.1, -1.0, -0.8, 0.7, 0.4, -0.6, -0.1, 0.6, 0.2, 0.4],
    volatility: 1.0,
    color: "#10b981",
  },
};

// Get index data
export const getIndexData = (index: BenchmarkIndex) => {
  return INDEX_DATA[index];
};

// Get all available indices
export const getAvailableIndices = (): { value: BenchmarkIndex; label: string }[] => {
  return [
    { value: "sp500", label: "S&P 500" },
    { value: "nasdaq100", label: "Nasdaq-100" },
    { value: "dowjones", label: "Dow Jones" },
  ];
};

// Generate benchmark performance data for selected index
export const generateBenchmarkData = (
  performanceData: PerformanceData[],
  index: BenchmarkIndex
): BenchmarkComparison[] => {
  const indexData = getIndexData(index);
  const benchmarkReturns = indexData.returns;

  return performanceData.map((data, idx) => ({
    date: data.date,
    portfolioReturn: data.return,
    benchmarkReturn: benchmarkReturns[idx] || 0.5,
    outperformance: data.return - (benchmarkReturns[idx] || 0.5),
  }));
};

// Calculate benchmark metrics for selected index
export const calculateBenchmarkMetrics = (
  performanceData: PerformanceData[],
  portfolioMetrics: {
    ytdReturn: number;
    sharpeRatio: number;
    volatility: number;
  },
  index: BenchmarkIndex
): BenchmarkMetrics => {
  const indexData = getIndexData(index);
  const benchmarkReturns = indexData.returns;

  // Calculate benchmark YTD return (average of available returns)
  const benchmarkYTD = benchmarkReturns.slice(0, performanceData.length).reduce((a, b) => a + b, 0) / performanceData.length;

  // Calculate benchmark Sharpe ratio (assuming risk-free rate of 4.5%)
  const riskFreeRate = 4.5;
  const benchmarkSharpeRatio = (benchmarkYTD - riskFreeRate) / indexData.volatility;

  return {
    portfolioYTD: portfolioMetrics.ytdReturn,
    benchmarkYTD: benchmarkYTD,
    outperformance: portfolioMetrics.ytdReturn - benchmarkYTD,
    volatilityDifference: portfolioMetrics.volatility - indexData.volatility,
    sharpeComparison: portfolioMetrics.sharpeRatio - benchmarkSharpeRatio,
  };
};

// Get benchmark status text
export const getBenchmarkStatus = (outperformance: number): string => {
  if (outperformance > 1) return "Significantly Outperforming";
  if (outperformance > 0) return "Outperforming";
  if (outperformance > -1) return "Underperforming";
  return "Significantly Underperforming";
};

// Get benchmark status color
export const getBenchmarkStatusColor = (outperformance: number): string => {
  if (outperformance > 1) return "#10b981"; // Emerald
  if (outperformance > 0) return "#3b82f6"; // Blue
  if (outperformance > -1) return "#f59e0b"; // Amber
  return "#ef4444"; // Red
};

// Get index color
export const getIndexColor = (index: BenchmarkIndex): string => {
  return getIndexData(index).color;
};

// Get index name
export const getIndexName = (index: BenchmarkIndex): string => {
  return getIndexData(index).name;
};
