import { PerformanceData } from "./analytics";

export type BenchmarkIndex = "sp500" | "nasdaq100" | "dowjones";
export type DateRange = "1M" | "3M" | "6M" | "1Y" | "YTD";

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
    color: "#f97316",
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

// Filter performance data by date range
export const filterDataByDateRange = (
  performanceData: PerformanceData[],
  dateRange: DateRange
): PerformanceData[] => {
  // If no data, return all data
  if (performanceData.length === 0) {
    return performanceData;
  }

  const now = new Date();
  let startDate = new Date();

  switch (dateRange) {
    case "1M":
      startDate.setMonth(now.getMonth() - 1);
      break;
    case "3M":
      startDate.setMonth(now.getMonth() - 3);
      break;
    case "6M":
      startDate.setMonth(now.getMonth() - 6);
      break;
    case "1Y":
      startDate.setFullYear(now.getFullYear() - 1);
      break;
    case "YTD":
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
  }

  const filtered = performanceData.filter((data) => {
    const dataDate = new Date(data.date);
    return dataDate >= startDate;
  });

  // If no data matches the filter, return all data
  return filtered.length > 0 ? filtered : performanceData;
};

// Generate benchmark performance data for selected index
export const generateBenchmarkData = (
  performanceData: PerformanceData[],
  index: BenchmarkIndex,
  dateRange: DateRange = "YTD"
): BenchmarkComparison[] => {
  const indexData = getIndexData(index);
  const benchmarkReturns = indexData.returns;
  const filteredData = filterDataByDateRange(performanceData, dateRange);

  return filteredData.map((data, idx) => ({
    date: data.date,
    portfolioReturn: data.return,
    benchmarkReturn: benchmarkReturns[idx % benchmarkReturns.length] || 0.5,
    outperformance: data.return - (benchmarkReturns[idx % benchmarkReturns.length] || 0.5),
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
  index: BenchmarkIndex,
  dateRange: DateRange = "YTD"
): BenchmarkMetrics => {
  const indexData = getIndexData(index);
  const benchmarkReturns = indexData.returns;
  const filteredData = filterDataByDateRange(performanceData, dateRange);

  // Handle empty data
  if (filteredData.length === 0) {
    return {
      portfolioYTD: 0,
      benchmarkYTD: 0,
      outperformance: 0,
      volatilityDifference: 0,
      sharpeComparison: 0,
    };
  }

  // Calculate benchmark return for the selected period
  const benchmarkPeriodReturn =
    benchmarkReturns.slice(0, filteredData.length).reduce((a, b) => a + b, 0) /
    filteredData.length;

  // Calculate portfolio return for the selected period
  const portfolioPeriodReturn =
    filteredData.reduce((sum, data) => sum + data.return, 0) / filteredData.length;

  // Calculate benchmark Sharpe ratio (assuming risk-free rate of 4.5%)
  const riskFreeRate = 4.5;
  const benchmarkSharpeRatio = (benchmarkPeriodReturn - riskFreeRate) / indexData.volatility;

  return {
    portfolioYTD: portfolioPeriodReturn,
    benchmarkYTD: benchmarkPeriodReturn,
    outperformance: portfolioPeriodReturn - benchmarkPeriodReturn,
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
