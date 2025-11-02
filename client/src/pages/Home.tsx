'use client';
import { Input } from "@/components/ui/input";
import { useTheme } from "@/contexts/ThemeContext";
import { Moon, Sun, ArrowUpDown, X, Download, BarChart3, PieChart as PieChartIcon, ExternalLink, Newspaper, RefreshCw, Bell, AlertCircle, Trash2, Star, TrendingUp, TrendingDown, MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

interface Stock {
  symbol: string;
  quantity: number;
  purchasePrice: number;
  currentPrice: number;
  notes?: string;
}

interface WatchlistItem {
  symbol: string;
  currentPrice: number;
  previousPrice: number;
  addedDate: string;
  notes?: string;
}

interface PriceAlert {
  symbol: string;
  upperTarget?: number;
  lowerTarget?: number;
}

interface ChartData {
  name: string;
  value: number;
}

interface NewsArticle {
  id: string;
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  symbol: string;
  isMajor?: boolean;
}

type SortField = "symbol" | "quantity" | "profitLoss" | null;
type SortOrder = "asc" | "desc";
type ChartType = "pie" | "bar";
type TabType = "portfolio" | "watchlist";

// Color palette for charts
const COLORS = [
  "#3b82f6", // blue
  "#ef4444", // red
  "#10b981", // green
  "#f59e0b", // amber
  "#8b5cf6", // purple
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#14b8a6", // teal
  "#f97316", // orange
  "#6366f1", // indigo
];

// Major news keywords
const MAJOR_NEWS_KEYWORDS = [
  "earnings",
  "upgrade",
  "downgrade",
  "acquisition",
  "merger",
  "partnership",
  "breakthrough",
  "record",
  "bankruptcy",
  "scandal",
  "regulatory",
  "lawsuit",
  "ipo",
  "split",
];

// Mock financial news data - in production, this would come from a real API
const generateMockNews = (symbols: string[]): NewsArticle[] => {
  const newsTemplates = [
    {
      title: "{symbol} announces strong quarterly earnings",
      description: "The company reported better-than-expected earnings for the quarter, driving investor confidence.",
      source: "Financial Times",
      isMajor: true,
    },
    {
      title: "{symbol} stock rises on new product launch",
      description: "Investors respond positively to the announcement of innovative new products in the pipeline.",
      source: "Bloomberg",
      isMajor: false,
    },
    {
      title: "Analyst upgrades {symbol} to buy rating",
      description: "A major investment bank upgraded the stock, citing strong fundamentals and growth potential.",
      source: "MarketWatch",
      isMajor: true,
    },
    {
      title: "{symbol} expands into new markets",
      description: "The company announced expansion plans into emerging markets, signaling growth opportunities.",
      source: "Reuters",
      isMajor: false,
    },
    {
      title: "{symbol} partners with industry leader",
      description: "Strategic partnership announced to strengthen market position and drive innovation.",
      source: "Yahoo Finance",
      isMajor: true,
    },
    {
      title: "{symbol} beats revenue expectations",
      description: "Latest quarterly report shows revenue growth exceeding analyst expectations.",
      source: "CNBC",
      isMajor: true,
    },
  ];

  const articles: NewsArticle[] = [];
  const now = new Date();

  symbols.forEach((symbol) => {
    for (let i = 0; i < 2; i++) {
      const template = newsTemplates[Math.floor(Math.random() * newsTemplates.length)];
      const daysAgo = Math.floor(Math.random() * 7);
      const publishedDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

      articles.push({
        id: `${symbol}-${i}-${Math.random()}`,
        title: template.title.replace("{symbol}", symbol),
        description: template.description,
        url: `https://example.com/news/${symbol}/${i}`,
        source: template.source,
        publishedAt: publishedDate.toISOString(),
        symbol,
        isMajor: template.isMajor,
      });
    }
  });

  return articles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
};

// Mock stock price generator
const generateMockPrice = (symbol: string): number => {
  const basePrices: Record<string, number> = {
    AAPL: 145.02,
    GOOGL: 1044.80,
    MSFT: 420.50,
    TSLA: 86.53,
    AMZN: 195.75,
    META: 520.30,
    NVDA: 875.20,
    NFLX: 285.40,
  };

  return basePrices[symbol] || Math.random() * 500 + 50;
};

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [priceAlerts, setPriceAlerts] = useState<PriceAlert[]>([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [sortField, setSortField] = useState<SortField>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [searchQuery, setSearchQuery] = useState("");
  const [chartType, setChartType] = useState<ChartType>("pie");
  const [activeTab, setActiveTab] = useState<TabType>("portfolio");
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date>(new Date());
  const [expandedNotes, setExpandedNotes] = useState<string | null>(null);
  const [expandedWatchlistNotes, setExpandedWatchlistNotes] = useState<string | null>(null);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedStocks = localStorage.getItem("stocks");
    const savedWatchlist = localStorage.getItem("watchlist");
    const savedAlerts = localStorage.getItem("priceAlerts");
    const savedNotifications = localStorage.getItem("notificationsEnabled");
    const savedChartType = localStorage.getItem("chartType");

    if (savedStocks) setStocks(JSON.parse(savedStocks));
    if (savedWatchlist) setWatchlist(JSON.parse(savedWatchlist));
    if (savedAlerts) setPriceAlerts(JSON.parse(savedAlerts));
    if (savedNotifications) setNotificationsEnabled(JSON.parse(savedNotifications));
    if (savedChartType) setChartType(JSON.parse(savedChartType));

    // Request notification permission
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // Save stocks to localStorage
  useEffect(() => {
    localStorage.setItem("stocks", JSON.stringify(stocks));
  }, [stocks]);

  // Save watchlist to localStorage
  useEffect(() => {
    localStorage.setItem("watchlist", JSON.stringify(watchlist));
  }, [watchlist]);

  // Save alerts to localStorage
  useEffect(() => {
    localStorage.setItem("priceAlerts", JSON.stringify(priceAlerts));
  }, [priceAlerts]);

  // Save notifications preference
  useEffect(() => {
    localStorage.setItem("notificationsEnabled", JSON.stringify(notificationsEnabled));
  }, [notificationsEnabled]);

  // Save chart type preference
  useEffect(() => {
    localStorage.setItem("chartType", JSON.stringify(chartType));
  }, [chartType]);

  // Generate news and check alerts
  useEffect(() => {
    const allSymbols = [...stocks.map((s) => s.symbol), ...watchlist.map((w) => w.symbol)];
    if (allSymbols.length > 0) {
      setNewsArticles(generateMockNews(allSymbols));
    }

    // Check price alerts
    const allItems = [
      ...stocks.map((s) => ({ symbol: s.symbol, currentPrice: s.currentPrice })),
      ...watchlist.map((w) => ({ symbol: w.symbol, currentPrice: w.currentPrice })),
    ];

    priceAlerts.forEach((alert) => {
      const item = allItems.find((i) => i.symbol === alert.symbol);
      if (item) {
        if (alert.upperTarget && item.currentPrice >= alert.upperTarget && notificationsEnabled) {
          sendNotification(`${alert.symbol} reached $${alert.upperTarget}`, `Current price: $${item.currentPrice.toFixed(2)}`);
        }
        if (alert.lowerTarget && item.currentPrice <= alert.lowerTarget && notificationsEnabled) {
          sendNotification(`${alert.symbol} dropped to $${alert.lowerTarget}`, `Current price: $${item.currentPrice.toFixed(2)}`);
        }
      }
    });

    // Check for major news notifications
    newsArticles.forEach((article) => {
      if (article.isMajor && notificationsEnabled) {
        const alertKey = `notified-${article.id}`;
        if (!localStorage.getItem(alertKey)) {
          sendNotification(`Major News: ${article.symbol}`, article.title);
          localStorage.setItem(alertKey, "true");
        }
      }
    });
  }, [stocks, watchlist, priceAlerts, notificationsEnabled, newsArticles]);

  const sendNotification = (title: string, body: string) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, {
        body,
        icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='75' font-size='75'>📈</text></svg>",
      });
    }
  };

  const handleAddStock = () => {
    const symbolInput = (document.querySelector('input[placeholder="e.g., AAPL, GOOGL"]') as HTMLInputElement)?.value || "";
    const quantityInput = (document.querySelector('input[placeholder="e.g., 10"]') as HTMLInputElement)?.value || "";
    const priceInput = (document.querySelector('input[placeholder="e.g., 150.00"]') as HTMLInputElement)?.value || "";

    if (!symbolInput || !quantityInput || !priceInput) {
      alert("Please fill in all fields");
      return;
    }

    const newStock: Stock = {
      symbol: symbolInput.toUpperCase(),
      quantity: parseInt(quantityInput),
      purchasePrice: parseFloat(priceInput),
      currentPrice: generateMockPrice(symbolInput.toUpperCase()),
    };

    setStocks([...stocks, newStock]);

    // Clear inputs
    (document.querySelector('input[placeholder="e.g., AAPL, GOOGL"]') as HTMLInputElement).value = "";
    (document.querySelector('input[placeholder="e.g., 10"]') as HTMLInputElement).value = "";
    (document.querySelector('input[placeholder="e.g., 150.00"]') as HTMLInputElement).value = "";
  };

  const handleAddToWatchlist = () => {
    const symbolInput = (document.querySelector('input[placeholder="e.g., TSLA, MSFT"]') as HTMLInputElement)?.value || "";

    if (!symbolInput) {
      alert("Please enter a stock symbol");
      return;
    }

    const symbol = symbolInput.toUpperCase();
    if (watchlist.some((w) => w.symbol === symbol)) {
      alert("Stock already in watchlist");
      return;
    }

    const currentPrice = generateMockPrice(symbol);
    const newItem: WatchlistItem = {
      symbol,
      currentPrice,
      previousPrice: currentPrice,
      addedDate: new Date().toISOString().split("T")[0],
    };

    setWatchlist([...watchlist, newItem]);
    (document.querySelector('input[placeholder="e.g., TSLA, MSFT"]') as HTMLInputElement).value = "";
  };

  const handleRemoveStock = (symbol: string) => {
    setStocks(stocks.filter((s) => s.symbol !== symbol));
    setPriceAlerts(priceAlerts.filter((a) => a.symbol !== symbol));
  };

  const handleRemoveWatchlistItem = (symbol: string) => {
    setWatchlist(watchlist.filter((w) => w.symbol !== symbol));
    setPriceAlerts(priceAlerts.filter((a) => a.symbol !== symbol));
  };

  const handleSetPriceAlert = (symbol: string, upper?: number, lower?: number) => {
    const existingAlert = priceAlerts.find((a) => a.symbol === symbol);
    if (existingAlert) {
      setPriceAlerts(priceAlerts.map((a) => (a.symbol === symbol ? { symbol, upperTarget: upper, lowerTarget: lower } : a)));
    } else {
      setPriceAlerts([...priceAlerts, { symbol, upperTarget: upper, lowerTarget: lower }]);
    }
  };

  const handleRemovePriceAlert = (symbol: string) => {
    setPriceAlerts(priceAlerts.filter((a) => a.symbol !== symbol));
  };

  const handleUpdateNotes = (symbol: string, notes: string) => {
    setStocks(stocks.map((s) => (s.symbol === symbol ? { ...s, notes } : s)));
  };

  const handleUpdateWatchlistNotes = (symbol: string, notes: string) => {
    setWatchlist(watchlist.map((w) => (w.symbol === symbol ? { ...w, notes } : w)));
  };

  const handleRefreshNews = () => {
    const allSymbols = [...stocks.map((s) => s.symbol), ...watchlist.map((w) => w.symbol)];
    if (allSymbols.length > 0) {
      setNewsArticles(generateMockNews(allSymbols));
      setLastRefreshTime(new Date());
    }
  };

  const handleExportCSV = () => {
    const headers = ["Symbol", "Quantity", "Purchase Price", "Current Price", "Profit/Loss", "Notes"];
    const rows = stocks.map((s) => [
      s.symbol,
      s.quantity,
      s.purchasePrice.toFixed(2),
      s.currentPrice.toFixed(2),
      ((s.currentPrice - s.purchasePrice) * s.quantity).toFixed(2),
      s.notes || "",
    ]);

    const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `portfolio_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getSortedStocks = () => {
    let sorted = [...stocks];

    if (searchQuery) {
      sorted = sorted.filter((s) => s.symbol.includes(searchQuery.toUpperCase()));
    }

    if (sortField) {
      sorted.sort((a, b) => {
        let aVal: any = a[sortField as keyof Stock];
        let bVal: any = b[sortField as keyof Stock];

        if (sortField === "profitLoss") {
          aVal = (a.currentPrice - a.purchasePrice) * a.quantity;
          bVal = (b.currentPrice - b.purchasePrice) * b.quantity;
        }

        if (typeof aVal === "string") {
          return sortOrder === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        }

        return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
      });
    }

    return sorted;
  };

  const getChartData = (): ChartData[] => {
    return stocks.map((s) => ({
      name: s.symbol,
      value: s.currentPrice * s.quantity,
    }));
  };

  const getTotalPortfolioValue = (): number => {
    return stocks.reduce((sum, s) => sum + s.currentPrice * s.quantity, 0);
  };

  const getTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  };

  const sortedStocks = getSortedStocks();
  const chartData = getChartData();
  const totalValue = getTotalPortfolioValue();

  return (
    <div className={`min-h-screen transition-colors duration-200 ${theme === "dark" ? "bg-gray-900 text-gray-100" : "bg-amber-50 text-gray-900"}`}>
      {/* Header */}
      <header className={`border-b ${theme === "dark" ? "border-gray-700 bg-gray-800" : "border-amber-200 bg-white"}`}>
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold">
            😎 Your Financial Overview 😎
          </h1>
          <div className="flex gap-4">
            <button
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
              title={notificationsEnabled ? "Disable notifications" : "Enable notifications"}
              className={`p-2 rounded-lg transition-colors ${notificationsEnabled ? (theme === "dark" ? "bg-blue-600 text-white" : "bg-blue-500 text-white") : theme === "dark" ? "bg-gray-700 text-gray-300" : "bg-gray-200 text-gray-600"}`}
            >
              <Bell size={20} />
            </button>
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-colors ${theme === "dark" ? "bg-gray-700 text-yellow-400" : "bg-gray-200 text-gray-700"}`}
            >
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className={`border-b ${theme === "dark" ? "border-gray-700 bg-gray-800" : "border-amber-200 bg-white"}`}>
        <div className="max-w-7xl mx-auto px-4 flex gap-4">
          <button
            onClick={() => setActiveTab("portfolio")}
            className={`px-4 py-3 font-semibold transition-colors ${activeTab === "portfolio" ? (theme === "dark" ? "text-blue-400 border-b-2 border-blue-400" : "text-blue-600 border-b-2 border-blue-600") : theme === "dark" ? "text-gray-400 hover:text-gray-200" : "text-gray-600 hover:text-gray-900"}`}
          >
            Portfolio
          </button>
          <button
            onClick={() => setActiveTab("watchlist")}
            className={`px-4 py-3 font-semibold transition-colors ${activeTab === "watchlist" ? (theme === "dark" ? "text-blue-400 border-b-2 border-blue-400" : "text-blue-600 border-b-2 border-blue-600") : theme === "dark" ? "text-gray-400 hover:text-gray-200" : "text-gray-600 hover:text-gray-900"}`}
          >
            Watchlist
          </button>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Portfolio Tab */}
        {activeTab === "portfolio" && (
          <>
            {/* Input Form */}
            <div className={`rounded-lg p-6 mb-8 ${theme === "dark" ? "bg-gray-800" : "bg-white"}`}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Stock</label>
                  <Input placeholder="e.g., AAPL, GOOGL" className={theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : ""} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Quantity</label>
                  <Input type="number" placeholder="e.g., 10" className={theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : ""} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Bought At</label>
                  <Input type="number" placeholder="e.g., 150.00" className={theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : ""} />
                </div>
              </div>
              <button onClick={handleAddStock} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors">
                Add
              </button>
            </div>

            {/* Asset Allocation Section */}
            {stocks.length > 0 && (
              <div className={`rounded-lg p-6 mb-8 ${theme === "dark" ? "bg-gray-800" : "bg-white"}`}>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">Asset Allocation</h2>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setChartType("pie")}
                      className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${chartType === "pie" ? (theme === "dark" ? "bg-blue-600 text-white" : "bg-blue-500 text-white") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                    >
                      <PieChartIcon size={18} />
                      Pie Chart
                    </button>
                    <button
                      onClick={() => setChartType("bar")}
                      className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${chartType === "bar" ? (theme === "dark" ? "bg-blue-600 text-white" : "bg-blue-500 text-white") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                    >
                      <BarChart3 size={18} />
                      Bar Chart
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2">
                    {chartType === "pie" ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie data={chartData} cx="50%" cy="50%" labelLine={false} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} outerRadius={100} fill="#8884d8" dataKey="value">
                            {chartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => `$${(value as number).toFixed(2)}`} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke={theme === "dark" ? "#444" : "#ddd"} />
                          <XAxis dataKey="name" stroke={theme === "dark" ? "#999" : "#666"} />
                          <YAxis stroke={theme === "dark" ? "#999" : "#666"} />
                          <Tooltip formatter={(value) => `$${(value as number).toFixed(2)}`} contentStyle={{ backgroundColor: theme === "dark" ? "#333" : "#fff", border: `1px solid ${theme === "dark" ? "#555" : "#ddd"}` }} />
                          <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4">Portfolio Summary</h3>
                    <div className={`p-4 rounded-lg ${theme === "dark" ? "bg-gray-700" : "bg-gray-100"}`}>
                      <p className="text-sm text-gray-500 mb-2">Total Portfolio Value</p>
                      <p className="text-2xl font-bold mb-4">${totalValue.toFixed(2)}</p>

                      <h4 className="font-semibold mb-3">Holdings:</h4>
                      <div className="space-y-2">
                        {stocks.map((stock, index) => (
                          <div key={stock.symbol} className="flex justify-between items-center text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                              <span>{stock.symbol}</span>
                            </div>
                            <span className="font-semibold">{((stock.currentPrice * stock.quantity) / totalValue * 100).toFixed(1)}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Financial News Section */}
            {stocks.length > 0 && (
              <div className={`rounded-lg p-6 mb-8 ${theme === "dark" ? "bg-gray-800" : "bg-white"}`}>
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-2">
                    <Newspaper size={24} />
                    <h2 className="text-2xl font-bold">Financial News</h2>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-500">Last updated: {getTimeAgo(lastRefreshTime)}</span>
                    <button onClick={handleRefreshNews} className={`p-2 rounded-lg transition-colors ${theme === "dark" ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}>
                      <RefreshCw size={18} />
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {newsArticles.slice(0, 5).map((article) => (
                    <div key={article.id} className={`p-4 rounded-lg border-l-4 ${article.isMajor ? (theme === "dark" ? "border-orange-500 bg-gray-700" : "border-orange-500 bg-orange-50") : theme === "dark" ? "border-gray-600 bg-gray-700" : "border-gray-300 bg-gray-50"}`}>
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-blue-600">{article.symbol}</span>
                          {article.isMajor && <span className="bg-orange-500 text-white text-xs px-2 py-1 rounded">Major News</span>}
                        </div>
                        <span className="text-sm text-gray-500">{getTimeAgo(new Date(article.publishedAt))}</span>
                      </div>
                      <h3 className="font-semibold mb-2">{article.title}</h3>
                      <p className="text-sm text-gray-600 mb-3">{article.description}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">{article.source}</span>
                        <a href={article.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                          <ExternalLink size={16} />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stock List */}
            <div className={`rounded-lg p-6 ${theme === "dark" ? "bg-gray-800" : "bg-white"}`}>
              <h2 className="text-2xl font-bold mb-6">Stock List</h2>

              {stocks.length === 0 ? (
                <p className="text-gray-500">No stocks added</p>
              ) : (
                <>
                  {/* Sort and Search Controls */}
                  <div className="mb-6 space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          if (sortField === "symbol") {
                            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                          } else {
                            setSortField("symbol");
                            setSortOrder("asc");
                          }
                        }}
                        className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${sortField === "symbol" ? (theme === "dark" ? "bg-blue-600 text-white" : "bg-blue-500 text-white") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                      >
                        Symbol
                        {sortField === "symbol" && <ArrowUpDown size={16} />}
                      </button>
                      <button
                        onClick={() => {
                          if (sortField === "quantity") {
                            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                          } else {
                            setSortField("quantity");
                            setSortOrder("asc");
                          }
                        }}
                        className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${sortField === "quantity" ? (theme === "dark" ? "bg-blue-600 text-white" : "bg-blue-500 text-white") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                      >
                        Quantity
                        {sortField === "quantity" && <ArrowUpDown size={16} />}
                      </button>
                      <button
                        onClick={() => {
                          if (sortField === "profitLoss") {
                            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                          } else {
                            setSortField("profitLoss");
                            setSortOrder("asc");
                          }
                        }}
                        className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${sortField === "profitLoss" ? (theme === "dark" ? "bg-blue-600 text-white" : "bg-blue-500 text-white") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                      >
                        Profit/Loss
                        {sortField === "profitLoss" && <ArrowUpDown size={16} />}
                      </button>
                      <button onClick={handleExportCSV} className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}>
                        <Download size={16} />
                        Export CSV
                      </button>
                    </div>

                    {/* Search */}
                    <div className="relative">
                      <Input
                        placeholder="Search by symbol..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`pr-10 ${theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : ""}`}
                      />
                      {searchQuery && (
                        <button onClick={() => setSearchQuery("")} className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700">
                          <X size={20} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Stock Items */}
                  {sortedStocks.length === 0 ? (
                    <p className="text-gray-500">No stocks match your search</p>
                  ) : (
                    <div className="space-y-4">
                      {sortedStocks.map((stock) => {
                        const profitLoss = (stock.currentPrice - stock.purchasePrice) * stock.quantity;
                        const isProfit = profitLoss >= 0;
                        const alert = priceAlerts.find((a) => a.symbol === stock.symbol);

                        return (
                          <div key={stock.symbol} className={`p-4 rounded-lg border ${theme === "dark" ? "border-gray-700 bg-gray-700" : "border-gray-300 bg-gray-50"}`}>
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h3 className="text-lg font-bold">{stock.symbol}</h3>
                                <p className="text-sm text-gray-500">
                                  {stock.quantity} shares @ ${stock.purchasePrice.toFixed(2)}
                                </p>
                              </div>
                              <button onClick={() => handleRemoveStock(stock.symbol)} className={`p-2 rounded-lg transition-colors ${theme === "dark" ? "bg-red-900 hover:bg-red-800 text-red-200" : "bg-red-100 hover:bg-red-200 text-red-700"}`}>
                                <Trash2 size={18} />
                              </button>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                              <div>
                                <p className="text-xs text-gray-500 mb-1">Current Price</p>
                                <p className="text-lg font-semibold">${stock.currentPrice.toFixed(2)}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500 mb-1">Profit/Loss</p>
                                <p className={`text-lg font-semibold ${isProfit ? "text-green-600" : "text-red-600"}`}>
                                  {isProfit ? "+" : ""}${profitLoss.toFixed(2)}
                                </p>
                              </div>
                            </div>

                            {/* Price Alert */}
                            <div className="mb-4">
                              {alert && alert.upperTarget ? (
                                <p className="text-sm text-green-600 mb-2">
                                  ✓ Alert set: Upper: ${alert.upperTarget.toFixed(2)} {alert.lowerTarget ? `| Lower: $${alert.lowerTarget.toFixed(2)}` : ""}
                                </p>
                              ) : null}
                              <div className="flex gap-2">
                                <button
                                  onClick={() => {
                                    const upper = prompt("Upper target price (optional):");
                                    const lower = prompt("Lower target price (optional):");
                                    handleSetPriceAlert(stock.symbol, upper ? parseFloat(upper) : undefined, lower ? parseFloat(lower) : undefined);
                                  }}
                                  className={`px-3 py-1 rounded text-sm font-semibold transition-colors ${alert ? (theme === "dark" ? "bg-green-700 text-green-200 hover:bg-green-600" : "bg-green-200 text-green-700 hover:bg-green-300") : theme === "dark" ? "bg-gray-600 text-gray-200 hover:bg-gray-500" : "bg-gray-300 text-gray-700 hover:bg-gray-400"}`}
                                >
                                  {alert ? "Edit Alert" : "Set Alert"}
                                </button>
                                {alert && (
                                  <button onClick={() => handleRemovePriceAlert(stock.symbol)} className={`px-3 py-1 rounded text-sm font-semibold transition-colors ${theme === "dark" ? "bg-red-900 text-red-200 hover:bg-red-800" : "bg-red-200 text-red-700 hover:bg-red-300"}`}>
                                    Remove Alert
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Notes Section */}
                            <div className={`p-3 rounded-lg ${theme === "dark" ? "bg-gray-600" : "bg-white"}`}>
                              <button
                                onClick={() => setExpandedNotes(expandedNotes === stock.symbol ? null : stock.symbol)}
                                className="flex items-center gap-2 text-sm font-semibold mb-2 hover:text-blue-600 transition-colors"
                              >
                                <MessageSquare size={16} />
                                {stock.notes ? "Edit Notes" : "Add Notes"}
                              </button>
                              {expandedNotes === stock.symbol && (
                                <div className="mt-2">
                                  <textarea
                                    value={stock.notes || ""}
                                    onChange={(e) => handleUpdateNotes(stock.symbol, e.target.value)}
                                    placeholder="Add personal notes about this stock..."
                                    className={`w-full p-2 rounded border text-sm resize-none h-24 ${theme === "dark" ? "bg-gray-700 border-gray-500 text-white" : "bg-white border-gray-300"}`}
                                  />
                                  <button
                                    onClick={() => setExpandedNotes(null)}
                                    className="mt-2 px-3 py-1 bg-blue-600 text-white rounded text-sm font-semibold hover:bg-blue-700 transition-colors"
                                  >
                                    Done
                                  </button>
                                </div>
                              )}
                              {stock.notes && expandedNotes !== stock.symbol && (
                                <p className={`text-sm whitespace-pre-wrap ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>{stock.notes}</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </> 
              )}
            </div>
          </>
        )}

        {/* Watchlist Tab */}
        {activeTab === "watchlist" && (
          <>
            {/* Watchlist Input Form */}
            <div className={`rounded-lg p-6 mb-8 ${theme === "dark" ? "bg-gray-800" : "bg-white"}`}>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-2">Stock Symbol</label>
                  <Input placeholder="e.g., TSLA, MSFT" className={theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : ""} />
                </div>
                <div className="flex items-end">
                  <button onClick={handleAddToWatchlist} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors">
                    Add to Watchlist
                  </button>
                </div>
              </div>
            </div>

            {/* Watchlist Items */}
            <div className={`rounded-lg p-6 ${theme === "dark" ? "bg-gray-800" : "bg-white"}`}>
              <h2 className="text-2xl font-bold mb-6">My Watchlist</h2>

              {watchlist.length === 0 ? (
                <p className="text-gray-500">No stocks in your watchlist</p>
              ) : (
                <div className="space-y-4">
                  {watchlist.map((item) => {
                    const priceChange = item.currentPrice - item.previousPrice;
                    const percentChange = (priceChange / item.previousPrice) * 100;
                    const alert = priceAlerts.find((a) => a.symbol === item.symbol);

                    return (
                      <div key={item.symbol} className={`p-4 rounded-lg border ${theme === "dark" ? "border-gray-700 bg-gray-700" : "border-gray-300 bg-gray-50"}`}>
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="text-lg font-bold flex items-center gap-2">
                              {item.symbol}
                              <span className={`text-sm font-semibold flex items-center gap-1 ${priceChange >= 0 ? "text-green-600" : "text-red-600"}`}>
                                {priceChange >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                                {priceChange >= 0 ? "+" : ""}
                                {percentChange.toFixed(2)}%
                              </span>
                            </h3>
                            <p className="text-sm text-gray-500">Added {item.addedDate}</p>
                          </div>
                          <button onClick={() => handleRemoveWatchlistItem(item.symbol)} className={`p-2 rounded-lg transition-colors ${theme === "dark" ? "bg-red-900 hover:bg-red-800 text-red-200" : "bg-red-100 hover:bg-red-200 text-red-700"}`}>
                            <Trash2 size={18} />
                          </button>
                        </div>

                        <div className="mb-4">
                          <p className="text-xs text-gray-500 mb-1">Current Price</p>
                          <p className="text-2xl font-bold">${item.currentPrice.toFixed(2)}</p>
                        </div>

                        {/* Price Alert */}
                        <div className="mb-4">
                          {alert && alert.upperTarget ? (
                            <p className="text-sm text-green-600 mb-2">
                              ✓ Alert set: Upper: ${alert.upperTarget.toFixed(2)} {alert.lowerTarget ? `| Lower: $${alert.lowerTarget.toFixed(2)}` : ""}
                            </p>
                          ) : null}
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                const upper = prompt("Upper target price (optional):");
                                const lower = prompt("Lower target price (optional):");
                                handleSetPriceAlert(item.symbol, upper ? parseFloat(upper) : undefined, lower ? parseFloat(lower) : undefined);
                              }}
                              className={`px-3 py-1 rounded text-sm font-semibold transition-colors ${alert ? (theme === "dark" ? "bg-green-700 text-green-200 hover:bg-green-600" : "bg-green-200 text-green-700 hover:bg-green-300") : theme === "dark" ? "bg-gray-600 text-gray-200 hover:bg-gray-500" : "bg-gray-300 text-gray-700 hover:bg-gray-400"}`}
                            >
                              {alert ? "Edit Alert" : "Set Alert"}
                            </button>
                            {alert && (
                              <button onClick={() => handleRemovePriceAlert(item.symbol)} className={`px-3 py-1 rounded text-sm font-semibold transition-colors ${theme === "dark" ? "bg-red-900 text-red-200 hover:bg-red-800" : "bg-red-200 text-red-700 hover:bg-red-300"}`}>
                                Remove Alert
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Notes Section */}
                        <div className={`p-3 rounded-lg ${theme === "dark" ? "bg-gray-600" : "bg-white"}`}>
                          <button
                            onClick={() => setExpandedWatchlistNotes(expandedWatchlistNotes === item.symbol ? null : item.symbol)}
                            className="flex items-center gap-2 text-sm font-semibold mb-2 hover:text-blue-600 transition-colors"
                          >
                            <MessageSquare size={16} />
                            {item.notes ? "Edit Notes" : "Add Notes"}
                          </button>
                          {expandedWatchlistNotes === item.symbol && (
                            <div className="mt-2">
                              <textarea
                                value={item.notes || ""}
                                onChange={(e) => handleUpdateWatchlistNotes(item.symbol, e.target.value)}
                                placeholder="Add personal notes about this stock..."
                                className={`w-full p-2 rounded border text-sm resize-none h-24 ${theme === "dark" ? "bg-gray-700 border-gray-500 text-white" : "bg-white border-gray-300"}`}
                              />
                              <button
                                onClick={() => setExpandedWatchlistNotes(null)}
                                className="mt-2 px-3 py-1 bg-blue-600 text-white rounded text-sm font-semibold hover:bg-blue-700 transition-colors"
                              >
                                Done
                              </button>
                            </div>
                          )}
                          {item.notes && expandedWatchlistNotes !== item.symbol && (
                            <p className={`text-sm whitespace-pre-wrap ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>{item.notes}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
