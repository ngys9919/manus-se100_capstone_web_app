import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp, TrendingDown, Activity, AlertCircle, Download, FileText } from "lucide-react";
import { useRef } from "react";
import { PortfolioMetrics, PerformanceData } from "@/lib/analytics";
import { generateCompleteCSV, downloadCSV } from "@/lib/csvExport";
import { generatePDFReport } from "@/lib/pdfExport";

interface AnalyticsDashboardProps {
  metrics: PortfolioMetrics;
  performanceData: PerformanceData[];
  stocks?: Array<{ symbol: string; quantity: number; purchasePrice: number; currentPrice: number }>;
}

export default function AnalyticsDashboard({ metrics, performanceData, stocks = [] }: AnalyticsDashboardProps) {
  const isPositive = metrics.totalGain >= 0;
  const isGoodSharpe = metrics.sharpeRatio > 0.5;
  const chartRef = useRef<HTMLDivElement>(null);

  const handleExportCSV = () => {
    const csvContent = generateCompleteCSV(metrics, stocks, performanceData);
    const filename = `portfolio-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    downloadCSV(csvContent, filename);
  };

  const handleExportPDF = async () => {
    const chartElement = chartRef.current?.querySelector('[role="img"]') as HTMLElement;
    await generatePDFReport(metrics, stocks, performanceData, chartElement || undefined);
  };

  return (
    <div className="space-y-6">
      {/* Export Buttons */}
      <div className="flex justify-end gap-3 mb-4">
        <button
          onClick={handleExportPDF}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
        >
          <FileText size={18} />
          Export to PDF
        </button>
        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
        >
          <Download size={18} />
          Export to CSV
        </button>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* YTD Return */}
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">YTD Return</span>
            <TrendingUp className="w-4 h-4 text-blue-500" />
          </div>
          <div className={`text-2xl font-bold ${metrics.ytdReturn >= 0 ? "text-green-600" : "text-red-600"}`}>
            {metrics.ytdReturn.toFixed(2)}%
          </div>
        </div>

        {/* Sharpe Ratio */}
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Sharpe Ratio</span>
            <Activity className="w-4 h-4 text-purple-500" />
          </div>
          <div className={`text-2xl font-bold ${isGoodSharpe ? "text-green-600" : "text-orange-600"}`}>
            {metrics.sharpeRatio.toFixed(2)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Risk-adjusted return</p>
        </div>

        {/* Volatility */}
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Volatility</span>
            <AlertCircle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-600">{metrics.volatility.toFixed(2)}%</div>
          <p className="text-xs text-muted-foreground mt-1">Price variance</p>
        </div>

        {/* Max Drawdown */}
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Max Drawdown</span>
            <TrendingDown className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-bold text-red-600">{metrics.maxDrawdown.toFixed(2)}%</div>
          <p className="text-xs text-muted-foreground mt-1">Largest decline</p>
        </div>
      </div>

      {/* Performance Chart */}
      <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-border" ref={chartRef}>
        <h3 className="text-lg font-semibold mb-4">7-Day Performance</h3>
        <div style={{ height: "300px" }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px" }}
                formatter={(value: number) => value.toFixed(2)}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="return" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={{ fill: "#3b82f6", r: 4 }}
                activeDot={{ r: 6 }}
                name="Return %"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Total Invested</p>
          <p className="text-xl font-bold">${metrics.totalInvested.toFixed(2)}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Current Value</p>
          <p className="text-xl font-bold">${metrics.totalValue.toFixed(2)}</p>
        </div>
        <div className={`bg-white dark:bg-slate-800 rounded-lg p-4 border border-border`}>
          <p className="text-sm text-muted-foreground mb-1">Total Gain/Loss</p>
          <p className={`text-xl font-bold ${isPositive ? "text-green-600" : "text-red-600"}`}>
            ${metrics.totalGain.toFixed(2)}
          </p>
        </div>
        <div className={`bg-white dark:bg-slate-800 rounded-lg p-4 border border-border`}>
          <p className="text-sm text-muted-foreground mb-1">Return %</p>
          <p className={`text-xl font-bold ${isPositive ? "text-green-600" : "text-red-600"}`}>
            {metrics.gainPercentage.toFixed(2)}%
          </p>
        </div>
      </div>
    </div>
  );
}
