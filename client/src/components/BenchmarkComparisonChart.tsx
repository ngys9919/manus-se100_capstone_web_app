import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from "recharts";
import { TrendingUp, TrendingDown, Target } from "lucide-react";
import { BenchmarkComparison, BenchmarkMetrics, getBenchmarkStatus, getBenchmarkStatusColor, BenchmarkIndex, getIndexName, getIndexColor } from "@/lib/benchmarkComparison";

interface BenchmarkComparisonProps {
  benchmarkData: BenchmarkComparison[];
  benchmarkMetrics: BenchmarkMetrics;
  selectedBenchmark?: BenchmarkIndex;
}

export default function BenchmarkComparisonChart({ benchmarkData, benchmarkMetrics, selectedBenchmark = "sp500" }: BenchmarkComparisonProps) {
  const status = getBenchmarkStatus(benchmarkMetrics.outperformance);
  const statusColor = getBenchmarkStatusColor(benchmarkMetrics.outperformance);
  const isOutperforming = benchmarkMetrics.outperformance > 0;
  const benchmarkName = getIndexName(selectedBenchmark);
  const benchmarkColor = getIndexColor(selectedBenchmark);

  return (
    <div className="space-y-6">
      {/* Benchmark Status Card */}
      <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Target className="w-5 h-5" style={{ color: statusColor }} />
{benchmarkName} Benchmark Comparison
          </h3>
          <div
            className="px-3 py-1 rounded-full text-sm font-semibold text-white"
            style={{ backgroundColor: statusColor }}
          >
            {status}
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Portfolio YTD */}
          <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-4">
            <p className="text-sm text-muted-foreground mb-1">Portfolio YTD</p>
            <p className={`text-2xl font-bold ${benchmarkMetrics.portfolioYTD >= 0 ? "text-green-600" : "text-red-600"}`}>
              {benchmarkMetrics.portfolioYTD.toFixed(2)}%
            </p>
          </div>

          {/* Benchmark YTD */}
          <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-4">
            <p className="text-sm text-muted-foreground mb-1">Benchmark YTD</p>
            <p className={`text-2xl font-bold ${benchmarkMetrics.benchmarkYTD >= 0 ? "text-green-600" : "text-red-600"}`}>
              {benchmarkMetrics.benchmarkYTD.toFixed(2)}%
            </p>
          </div>

          {/* Outperformance */}
          <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-4">
            <p className="text-sm text-muted-foreground mb-1">Outperformance</p>
            <div className="flex items-center gap-2">
              <p className={`text-2xl font-bold ${isOutperforming ? "text-green-600" : "text-red-600"}`}>
                {benchmarkMetrics.outperformance.toFixed(2)}%
              </p>
              {isOutperforming ? (
                <TrendingUp className="w-5 h-5 text-green-600" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-600" />
              )}
            </div>
          </div>

          {/* Sharpe Ratio Comparison */}
          <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-4">
            <p className="text-sm text-muted-foreground mb-1">Sharpe Advantage</p>
            <p className={`text-2xl font-bold ${benchmarkMetrics.sharpeComparison >= 0 ? "text-green-600" : "text-red-600"}`}>
              {benchmarkMetrics.sharpeComparison.toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Risk-adjusted</p>
          </div>
        </div>
      </div>

      {/* Performance Comparison Chart */}
      <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-border">
        <h3 className="text-lg font-semibold mb-4">Performance Comparison</h3>
        <div style={{ height: "300px" }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={benchmarkData}>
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
                dataKey="portfolioReturn"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ fill: "#3b82f6", r: 4 }}
                activeDot={{ r: 6 }}
                name="Portfolio Return %"
              />
              <Line
                type="monotone"
                dataKey="benchmarkReturn"
                stroke={benchmarkColor}
                strokeWidth={2}
                dot={{ fill: benchmarkColor, r: 4 }}
                activeDot={{ r: 6 }}
                name={benchmarkName + " Return %"}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Outperformance Chart */}
      <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-border">
        <h3 className="text-lg font-semibold mb-4">Daily Outperformance</h3>
        <div style={{ height: "300px" }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={benchmarkData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px" }}
                formatter={(value: number) => value.toFixed(2)}
              />
              <Bar
                dataKey="outperformance"
                fill="#8b5cf6"
                radius={[8, 8, 0, 0]}
                name="Outperformance %"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Volatility Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Volatility Comparison</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Portfolio Volatility</span>
                <span className="text-sm font-bold">~0.00%</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: "0%" }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">{benchmarkName} Volatility</span>
                <span className="text-sm font-bold">~1.20%</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                <div className="h-2 rounded-full" style={{ backgroundColor: benchmarkColor, width: "100%" }}></div>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            Lower volatility indicates more stable returns with less price fluctuation.
          </p>
        </div>

        {/* Performance Summary */}
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Performance Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Best Day</span>
              <span className="text-sm font-bold text-green-600">
                +{Math.max(...benchmarkData.map((d) => d.outperformance)).toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Worst Day</span>
              <span className="text-sm font-bold text-red-600">
                {Math.min(...benchmarkData.map((d) => d.outperformance)).toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Average Daily</span>
              <span className="text-sm font-bold">
                {(benchmarkData.reduce((a, d) => a + d.outperformance, 0) / benchmarkData.length).toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Positive Days</span>
              <span className="text-sm font-bold text-green-600">
                {benchmarkData.filter((d) => d.outperformance > 0).length}/{benchmarkData.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
