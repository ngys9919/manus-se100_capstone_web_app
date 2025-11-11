interface Stock {
  symbol: string;
  quantity: number;
  purchasePrice: number;
  currentPrice: number;
  notes?: string;
}

export interface PortfolioMetrics {
  totalValue: number;
  totalInvested: number;
  totalGain: number;
  gainPercentage: number;
  ytdReturn: number;
  sharpeRatio: number;
  volatility: number;
  maxDrawdown: number;
}

export interface PerformanceData {
  date: string;
  value: number;
  return: number;
}

// Portfolio analytics calculations
export const calculatePortfolioMetrics = (stocks: Stock[]): PortfolioMetrics => {
  if (stocks.length === 0) {
    return {
      totalValue: 0,
      totalInvested: 0,
      totalGain: 0,
      gainPercentage: 0,
      ytdReturn: 0,
      sharpeRatio: 0,
      volatility: 0,
      maxDrawdown: 0,
    };
  }

  // Calculate total invested and current value
  const totalInvested = stocks.reduce((sum, stock) => sum + stock.quantity * stock.purchasePrice, 0);
  const totalValue = stocks.reduce((sum, stock) => sum + stock.quantity * stock.currentPrice, 0);
  const totalGain = totalValue - totalInvested;
  const gainPercentage = totalInvested > 0 ? (totalGain / totalInvested) * 100 : 0;

  // Calculate YTD return (simplified - assumes purchase at beginning of year)
  const currentYear = new Date().getFullYear();
  const yearStart = new Date(currentYear, 0, 1);
  const daysSinceYearStart = (new Date().getTime() - yearStart.getTime()) / (1000 * 60 * 60 * 24);
  const ytdReturn = daysSinceYearStart > 0 ? (gainPercentage * 365) / daysSinceYearStart : gainPercentage;

  // Calculate volatility (simplified - uses price variance)
  const priceChanges = stocks.map((stock) => {
    const change = (stock.currentPrice - stock.purchasePrice) / stock.purchasePrice;
    return change;
  });
  const avgChange = priceChanges.reduce((a, b) => a + b, 0) / priceChanges.length;
  const variance = priceChanges.reduce((sum, change) => sum + Math.pow(change - avgChange, 2), 0) / priceChanges.length;
  const volatility = Math.sqrt(variance) * 100;

  // Calculate Sharpe Ratio (simplified - assumes risk-free rate of 2%)
  const riskFreeRate = 2;
  const excessReturn = gainPercentage - riskFreeRate;
  const sharpeRatio = volatility > 0 ? excessReturn / volatility : 0;

  // Calculate Max Drawdown (simplified)
  const maxDrawdown = stocks.length > 0 ? Math.min(...priceChanges) * 100 : 0;

  return {
    totalValue,
    totalInvested,
    totalGain,
    gainPercentage,
    ytdReturn,
    sharpeRatio,
    volatility,
    maxDrawdown,
  };
};

// Generate performance history data
export const generatePerformanceData = (stocks: Stock[]): PerformanceData[] => {
  const data: PerformanceData[] = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    
    // Simulate performance with slight variance
    const baseValue = stocks.reduce((sum, stock) => sum + stock.quantity * stock.purchasePrice, 0);
    const variance = (Math.random() - 0.5) * 0.02; // ±1% variance
    const value = baseValue * (1 + variance);
    const returnValue = ((value - baseValue) / baseValue) * 100;
    
    data.push({ date: dateStr, value, return: returnValue });
  }
  
  return data;
};
