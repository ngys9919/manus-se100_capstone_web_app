import { PerformanceData } from "./analytics";

export interface BenchmarkComparison {
  date: string;
  portfolioReturn: number;
  sp500Return: number;
  outperformance: number;
}

export interface BenchmarkMetrics {
  portfolioYTD: number;
  sp500YTD: number;
  outperformance: number;
  volatilityDifference: number;
  sharpeComparison: number;
}

// Generate mock S&P 500 performance data
// In production, this would come from a real API like Alpha Vantage or Yahoo Finance
export const generateSP500Data = (performanceData: PerformanceData[]): BenchmarkComparison[] => {
  // S&P 500 historical returns (mock data based on realistic market movements)
  const sp500Returns = [0.5, 0.3, -0.8, -0.5, 1.0, 0.7, -0.3, 0.2, 0.9, 0.4, 0.6];

  return performanceData.map((data, index) => ({
    date: data.date,
    portfolioReturn: data.return,
    sp500Return: sp500Returns[index] || 0.5,
    outperformance: data.return - (sp500Returns[index] || 0.5),
  }));
};

// Calculate benchmark metrics
export const calculateBenchmarkMetrics = (
  performanceData: PerformanceData[],
  portfolioMetrics: {
    ytdReturn: number;
    sharpeRatio: number;
    volatility: number;
  }
): BenchmarkMetrics => {
  const sp500Returns = [0.5, 0.3, -0.8, -0.5, 1.0, 0.7, -0.3, 0.2, 0.9, 0.4, 0.6];

  // Calculate S&P 500 YTD return (average of available returns)
  const sp500YTD = sp500Returns.slice(0, performanceData.length).reduce((a, b) => a + b, 0) / performanceData.length;

  // Calculate S&P 500 volatility (mock calculation)
  const sp500Volatility = 1.2; // Typical S&P 500 volatility

  // Calculate S&P 500 Sharpe ratio (assuming risk-free rate of 4.5%)
  const riskFreeRate = 4.5;
  const sp500SharpeRatio = (sp500YTD - riskFreeRate) / sp500Volatility;

  return {
    portfolioYTD: portfolioMetrics.ytdReturn,
    sp500YTD: sp500YTD,
    outperformance: portfolioMetrics.ytdReturn - sp500YTD,
    volatilityDifference: portfolioMetrics.volatility - sp500Volatility,
    sharpeComparison: portfolioMetrics.sharpeRatio - sp500SharpeRatio,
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
