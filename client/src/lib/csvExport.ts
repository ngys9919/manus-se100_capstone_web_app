import { PortfolioMetrics, PerformanceData } from "./analytics";

interface Stock {
  symbol: string;
  quantity: number;
  purchasePrice: number;
  currentPrice: number;
  notes?: string;
}

// Generate CSV content for portfolio metrics
export const generateMetricsCSV = (metrics: PortfolioMetrics, stocks: Stock[]): string => {
  const lines: string[] = [];
  
  // Header
  lines.push("Portfolio Analytics Report");
  lines.push(`Generated: ${new Date().toLocaleString()}`);
  lines.push("");
  
  // Summary Metrics
  lines.push("PORTFOLIO SUMMARY");
  lines.push("Metric,Value");
  lines.push(`Total Invested,$${metrics.totalInvested.toFixed(2)}`);
  lines.push(`Current Value,$${metrics.totalValue.toFixed(2)}`);
  lines.push(`Total Gain/Loss,$${metrics.totalGain.toFixed(2)}`);
  lines.push(`Return %,${metrics.gainPercentage.toFixed(2)}%`);
  lines.push("");
  
  // Performance Metrics
  lines.push("PERFORMANCE METRICS");
  lines.push("Metric,Value");
  lines.push(`YTD Return,${metrics.ytdReturn.toFixed(2)}%`);
  lines.push(`Sharpe Ratio,${metrics.sharpeRatio.toFixed(2)}`);
  lines.push(`Volatility,${metrics.volatility.toFixed(2)}%`);
  lines.push(`Max Drawdown,${metrics.maxDrawdown.toFixed(2)}%`);
  lines.push("");
  
  // Holdings
  lines.push("HOLDINGS");
  lines.push("Symbol,Quantity,Purchase Price,Current Price,Value,Gain/Loss,Return %");
  stocks.forEach((stock) => {
    const value = stock.currentPrice * stock.quantity;
    const invested = stock.purchasePrice * stock.quantity;
    const gainLoss = value - invested;
    const returnPct = ((gainLoss / invested) * 100).toFixed(2);
    lines.push(
      `${stock.symbol},${stock.quantity},$${stock.purchasePrice.toFixed(2)},$${stock.currentPrice.toFixed(2)},$${value.toFixed(2)},$${gainLoss.toFixed(2)},${returnPct}%`
    );
  });
  
  return lines.join("\n");
};

// Generate CSV content for performance data
export const generatePerformanceCSV = (performanceData: PerformanceData[]): string => {
  const lines: string[] = [];
  
  // Header
  lines.push("Portfolio Performance History");
  lines.push(`Generated: ${new Date().toLocaleString()}`);
  lines.push("");
  
  // Data
  lines.push("Date,Portfolio Value,Return %");
  performanceData.forEach((data) => {
    lines.push(`${data.date},$${data.value.toFixed(2)},${data.return.toFixed(2)}%`);
  });
  
  return lines.join("\n");
};

// Generate combined CSV with all data
export const generateCompleteCSV = (
  metrics: PortfolioMetrics,
  stocks: Stock[],
  performanceData: PerformanceData[]
): string => {
  const metricsCSV = generateMetricsCSV(metrics, stocks);
  const performanceCSV = generatePerformanceCSV(performanceData);
  
  return `${metricsCSV}\n\n\n${performanceCSV}`;
};

// Download CSV file
export const downloadCSV = (csvContent: string, filename: string = "portfolio-analytics.csv"): void => {
  const element = document.createElement("a");
  const file = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  element.href = URL.createObjectURL(file);
  element.download = filename;
  element.style.display = "none";
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
};
