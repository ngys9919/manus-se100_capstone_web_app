import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/contexts/ThemeContext";
import { Moon, Sun, ArrowUpDown, X, Download, BarChart3, PieChart as PieChartIcon, ExternalLink, Newspaper, RefreshCw, Bell, AlertCircle, Trash2, Star, TrendingUp, TrendingDown } from "lucide-react";
import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

interface Stock {
  symbol: string;
  quantity: number;
  purchasePrice: number;
  currentPrice: number;
}

interface WatchlistItem {
  symbol: string;
  currentPrice: number;
  previousPrice: number;
  addedDate: string;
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

  const news: NewsArticle[] = [];
  let id = 0;

  symbols.forEach((symbol) => {
    // Generate 2-3 news items per symbol
    const newsCount = Math.floor(Math.random() * 2) + 2;
    for (let i = 0; i < newsCount; i++) {
      const template = newsTemplates[Math.floor(Math.random() * newsTemplates.length)];
      const daysAgo = Math.floor(Math.random() * 7) + 1;
      const date = new Date();
      date.setDate(date.getDate() - daysAgo);

      news.push({
        id: `${symbol}-${id}`,
        title: template.title.replace("{symbol}", symbol),
        description: template.description,
        url: `https://example.com/news/${symbol}-${id}`,
        source: template.source,
        publishedAt: date.toISOString(),
        symbol: symbol,
        isMajor: template.isMajor,
      });
      id++;
    }
  });

  // Sort by date descending
  return news.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
};

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [symbol, setSymbol] = useState("");
  const [quantity, setQuantity] = useState("");
  const [boughtAt, setBoughtAt] = useState("");
  const [watchlistSymbol, setWatchlistSymbol] = useState("");
  const [sortField, setSortField] = useState<SortField>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [searchQuery, setSearchQuery] = useState("");
  const [chartType, setChartType] = useState<ChartType>("pie");
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>("default");
  const [notifiedArticles, setNotifiedArticles] = useState<Set<string>>(new Set());
  const [priceAlerts, setPriceAlerts] = useState<PriceAlert[]>([]);
  const [expandedAlerts, setExpandedAlerts] = useState<Set<string>>(new Set());
  const [alertUpperTarget, setAlertUpperTarget] = useState<{ [key: string]: string }>({});
  const [alertLowerTarget, setAlertLowerTarget] = useState<{ [key: string]: string }>({});
  const [triggeredAlerts, setTriggeredAlerts] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<TabType>("portfolio");

  // Load data from localStorage on mount
  useEffect(() => {
    const savedStocks = localStorage.getItem("stocks");
    if (savedStocks) {
      try {
        setStocks(JSON.parse(savedStocks));
      } catch (e) {
        console.error("Error loading stocks:", e);
      }
    }

    const savedWatchlist = localStorage.getItem("watchlist");
    if (savedWatchlist) {
      try {
        setWatchlist(JSON.parse(savedWatchlist));
      } catch (e) {
        console.error("Error loading watchlist:", e);
      }
    }

    // Load chart preference from localStorage
    const savedChartType = localStorage.getItem("chartType") as ChartType | null;
    if (savedChartType) {
      setChartType(savedChartType);
    }

    // Load notification preferences from localStorage
    const savedNotificationsEnabled = localStorage.getItem("notificationsEnabled");
    if (savedNotificationsEnabled) {
      setNotificationsEnabled(JSON.parse(savedNotificationsEnabled));
    }

    // Load notified articles from localStorage
    const savedNotifiedArticles = localStorage.getItem("notifiedArticles");
    if (savedNotifiedArticles) {
      try {
        setNotifiedArticles(new Set(JSON.parse(savedNotifiedArticles)));
      } catch (e) {
        console.error("Error loading notified articles:", e);
      }
    }

    // Load price alerts from localStorage
    const savedPriceAlerts = localStorage.getItem("priceAlerts");
    if (savedPriceAlerts) {
      try {
        setPriceAlerts(JSON.parse(savedPriceAlerts));
      } catch (e) {
        console.error("Error loading price alerts:", e);
      }
    }

    // Check notification permission
    if ("Notification" in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  // Check price alerts when stocks update
  useEffect(() => {
    checkPriceAlerts();
  }, [stocks, watchlist]);

  // Request notification permission
  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      alert("This browser does not support notifications");
      return;
    }

    if (Notification.permission === "granted") {
      setNotificationsEnabled(true);
      localStorage.setItem("notificationsEnabled", JSON.stringify(true));
      return;
    }

    if (Notification.permission !== "denied") {
      try {
        const permission = await Notification.requestPermission();
        setNotificationPermission(permission);
        if (permission === "granted") {
          setNotificationsEnabled(true);
          localStorage.setItem("notificationsEnabled", JSON.stringify(true));
        }
      } catch (e) {
        console.error("Error requesting notification permission:", e);
      }
    }
  };

  // Send browser notification
  const sendNotification = (title: string, options?: NotificationOptions) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, {
        icon: "/favicon.ico",
        ...options,
      });
    }
  };

  // Check price alerts
  const checkPriceAlerts = () => {
    if (!notificationsEnabled || Notification.permission !== "granted") return;

    priceAlerts.forEach((alert) => {
      // Check portfolio stocks
      const stock = stocks.find((s) => s.symbol === alert.symbol);
      const watchItem = watchlist.find((w) => w.symbol === alert.symbol);
      const currentPrice = stock?.currentPrice || watchItem?.currentPrice;

      if (!currentPrice) return;

      const alertId = `${alert.symbol}-${alert.upperTarget}-${alert.lowerTarget}`;

      // Skip if already triggered
      if (triggeredAlerts.has(alertId)) return;

      let triggered = false;
      let message = "";

      if (alert.upperTarget && currentPrice >= alert.upperTarget) {
        triggered = true;
        message = `reached $${alert.upperTarget}`;
      } else if (alert.lowerTarget && currentPrice <= alert.lowerTarget) {
        triggered = true;
        message = `dropped to $${alert.lowerTarget}`;
      }

      if (triggered) {
        sendNotification(`🚨 ${alert.symbol} Price Alert`, {
          body: `${alert.symbol} ${message}. Current price: $${currentPrice.toFixed(2)}`,
          tag: alert.symbol,
          requireInteraction: true,
        });

        // Mark as triggered
        const updatedTriggered = new Set(triggeredAlerts);
        updatedTriggered.add(alertId);
        setTriggeredAlerts(updatedTriggered);
      }
    });
  };

  // Check for major news and send notifications
  const checkForMajorNews = (newsList: NewsArticle[]) => {
    if (!notificationsEnabled || Notification.permission !== "granted") return;

    newsList.forEach((article) => {
      // Skip if already notified about this article
      if (notifiedArticles.has(article.id)) return;

      // Check if this is a major news article
      const isMajorNews = article.isMajor || 
        MAJOR_NEWS_KEYWORDS.some((keyword) =>
          article.title.toLowerCase().includes(keyword)
        );

      if (isMajorNews) {
        sendNotification(`📈 ${article.symbol} - Major News Alert`, {
          body: article.title,
          tag: article.symbol,
          requireInteraction: false,
        });

        // Mark as notified
        const updatedNotified = new Set(notifiedArticles);
        updatedNotified.add(article.id);
        setNotifiedArticles(updatedNotified);
        localStorage.setItem("notifiedArticles", JSON.stringify(Array.from(updatedNotified)));
      }
    });
  };

  // Function to refresh news
  const refreshNews = (stocksList: Stock[] = stocks, watchlistItems: WatchlistItem[] = watchlist) => {
    setIsRefreshing(true);
    // Simulate network delay
    setTimeout(() => {
      const allSymbols = [
        ...stocksList.map((s) => s.symbol),
        ...watchlistItems.map((w) => w.symbol),
      ];
      const uniqueSymbols = Array.from(new Set(allSymbols));
      
      if (uniqueSymbols.length > 0) {
        const mockNews = generateMockNews(uniqueSymbols);
        setNews(mockNews);
        setLastRefreshTime(new Date());
        
        // Check for major news and send notifications
        checkForMajorNews(mockNews);
      }
      setIsRefreshing(false);
    }, 300);
  };

  // Fetch news when stocks or watchlist change
  useEffect(() => {
    if (stocks.length > 0 || watchlist.length > 0) {
      refreshNews(stocks, watchlist);
    } else {
      setNews([]);
      setLastRefreshTime(null);
    }
  }, [stocks, watchlist]);

  // Auto-refresh news every 15 minutes
  useEffect(() => {
    if (stocks.length === 0 && watchlist.length === 0) return;

    // Refresh immediately on mount
    refreshNews();

    // Set up interval for auto-refresh every 15 minutes (900000 ms)
    const refreshInterval = setInterval(() => {
      refreshNews();
    }, 900000); // 15 minutes

    // Cleanup interval on unmount
    return () => clearInterval(refreshInterval);
  }, [stocks.length, watchlist.length]);

  // Fetch current price for a stock symbol (simulated for demo)
  const fetchCurrentPrice = async (stockSymbol: string, purchasePrice?: number): Promise<number> => {
    // For demo purposes, generate a random price variation
    // In production, this would call a real stock API
    const basePrice = purchasePrice || 100;
    const variation = 0.8 + Math.random() * 0.4; // Random between 0.8 and 1.2
    return basePrice * variation;
  };

  const handleAddStock = async () => {
    const trimmedSymbol = symbol.trim().toUpperCase();
    const parsedQuantity = parseFloat(quantity);
    const parsedBoughtAt = parseFloat(boughtAt);

    if (!trimmedSymbol || isNaN(parsedQuantity) || isNaN(parsedBoughtAt)) {
      return;
    }

    const currentPrice = await fetchCurrentPrice(trimmedSymbol, parsedBoughtAt);

    const newStock: Stock = {
      symbol: trimmedSymbol,
      quantity: parsedQuantity,
      purchasePrice: parsedBoughtAt,
      currentPrice: currentPrice,
    };

    const updatedStocks = [...stocks, newStock];
    setStocks(updatedStocks);
    localStorage.setItem("stocks", JSON.stringify(updatedStocks));
    
    // Clear form
    setSymbol("");
    setQuantity("");
    setBoughtAt("");
  };

  const handleAddToWatchlist = async () => {
    const trimmedSymbol = watchlistSymbol.trim().toUpperCase();

    if (!trimmedSymbol) {
      return;
    }

    // Check if already in watchlist
    if (watchlist.some((w) => w.symbol === trimmedSymbol)) {
      return;
    }

    // Check if already in portfolio
    if (stocks.some((s) => s.symbol === trimmedSymbol)) {
      return;
    }

    const currentPrice = await fetchCurrentPrice(trimmedSymbol, 100);

    const newWatchlistItem: WatchlistItem = {
      symbol: trimmedSymbol,
      currentPrice: currentPrice,
      previousPrice: currentPrice,
      addedDate: new Date().toISOString(),
    };

    const updatedWatchlist = [...watchlist, newWatchlistItem];
    setWatchlist(updatedWatchlist);
    localStorage.setItem("watchlist", JSON.stringify(updatedWatchlist));
    
    // Clear form
    setWatchlistSymbol("");
  };

  const handleRemoveFromWatchlist = (symbolToRemove: string) => {
    const updatedWatchlist = watchlist.filter((w) => w.symbol !== symbolToRemove);
    setWatchlist(updatedWatchlist);
    localStorage.setItem("watchlist", JSON.stringify(updatedWatchlist));
  };

  const calculateProfitLoss = (stock: Stock) => {
    return (stock.currentPrice - stock.purchasePrice) * stock.quantity;
  };

  const calculatePortfolioValue = (stock: Stock) => {
    return stock.currentPrice * stock.quantity;
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Toggle sort order if clicking the same field
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      // Set new sort field and reset to ascending
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleChartTypeChange = (type: ChartType) => {
    setChartType(type);
    localStorage.setItem("chartType", type);
  };

  const handleSetPriceAlert = (stockSymbol: string) => {
    const upperValue = alertUpperTarget[stockSymbol];
    const lowerValue = alertLowerTarget[stockSymbol];

    if (!upperValue && !lowerValue) {
      return;
    }

    const upperNum = upperValue ? parseFloat(upperValue) : undefined;
    const lowerNum = lowerValue ? parseFloat(lowerValue) : undefined;

    if ((upperNum && isNaN(upperNum)) || (lowerNum && isNaN(lowerNum))) {
      return;
    }

    // Remove existing alert for this symbol
    const updatedAlerts = priceAlerts.filter((a) => a.symbol !== stockSymbol);

    // Add new alert
    updatedAlerts.push({
      symbol: stockSymbol,
      upperTarget: upperNum,
      lowerTarget: lowerNum,
    });

    setPriceAlerts(updatedAlerts);
    localStorage.setItem("priceAlerts", JSON.stringify(updatedAlerts));

    // Clear input fields
    setAlertUpperTarget({ ...alertUpperTarget, [stockSymbol]: "" });
    setAlertLowerTarget({ ...alertLowerTarget, [stockSymbol]: "" });

    // Collapse the alert form
    const updated = new Set(expandedAlerts);
    updated.delete(stockSymbol);
    setExpandedAlerts(updated);
  };

  const handleRemovePriceAlert = (stockSymbol: string) => {
    const updatedAlerts = priceAlerts.filter((a) => a.symbol !== stockSymbol);
    setPriceAlerts(updatedAlerts);
    localStorage.setItem("priceAlerts", JSON.stringify(updatedAlerts));
  };

  const getSortedStocks = () => {
    if (!sortField) return stocks;

    const sorted = [...stocks].sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortField) {
        case "symbol":
          aValue = a.symbol;
          bValue = b.symbol;
          break;
        case "quantity":
          aValue = a.quantity;
          bValue = b.quantity;
          break;
        case "profitLoss":
          aValue = calculateProfitLoss(a);
          bValue = calculateProfitLoss(b);
          break;
        default:
          return 0;
      }

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortOrder === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
      }

      return 0;
    });

    return sorted;
  };

  const getFilteredAndSortedStocks = () => {
    let filtered = getSortedStocks();
    
    if (searchQuery.trim()) {
      const query = searchQuery.trim().toUpperCase();
      filtered = filtered.filter((stock) =>
        stock.symbol.includes(query)
      );
    }
    
    return filtered;
  };

  const getChartData = (): ChartData[] => {
    return stocks.map((stock) => ({
      name: stock.symbol,
      value: calculatePortfolioValue(stock),
    }));
  };

  const getTotalPortfolioValue = () => {
    return stocks.reduce((sum, stock) => sum + calculatePortfolioValue(stock), 0);
  };

  const exportToCSV = () => {
    if (stocks.length === 0) {
      return;
    }

    // Create CSV header
    const headers = ["Symbol", "Quantity", "Purchase Price", "Current Price", "Profit/Loss"];
    
    // Create CSV rows
    const rows = stocks.map((stock) => {
      const profitLoss = calculateProfitLoss(stock);
      return [
        stock.symbol,
        stock.quantity.toString(),
        stock.purchasePrice.toFixed(2),
        stock.currentPrice.toFixed(2),
        profitLoss.toFixed(2),
      ];
    });

    // Combine headers and rows
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    // Create blob and download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    
    // Generate filename with timestamp
    const timestamp = new Date().toISOString().split("T")[0];
    link.setAttribute("href", url);
    link.setAttribute("download", `portfolio_${timestamp}.csv`);
    link.style.visibility = "hidden";
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const SortButton = ({ field, label }: { field: SortField; label: string }) => {
    const isActive = sortField === field;
    return (
      <Button
        variant={isActive ? "default" : "outline"}
        size="sm"
        onClick={() => handleSort(field)}
        className="flex items-center gap-2"
      >
        {label}
        {isActive && (
          <ArrowUpDown className={`h-4 w-4 ${sortOrder === "desc" ? "rotate-180" : ""}`} />
        )}
      </Button>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }
  };

  const formatRefreshTime = (date: Date | null) => {
    if (!date) return "Never";
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return "Just now";
    if (diffMins === 1) return "1 minute ago";
    if (diffMins < 60) return `${diffMins} minutes ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours === 1) return "1 hour ago";
    if (diffHours < 24) return `${diffHours} hours ago`;
    
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const getPriceChange = (watchItem: WatchlistItem) => {
    const change = watchItem.currentPrice - watchItem.previousPrice;
    const changePercent = (change / watchItem.previousPrice) * 100;
    return { change, changePercent };
  };

  const chartData = getChartData();
  const isDarkTheme = theme === "dark";

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Theme Toggle Button */}
      <div className="fixed top-4 right-4 z-10 flex gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={requestNotificationPermission}
          className={`rounded-full w-10 h-10 ${notificationsEnabled ? "text-green-600 dark:text-green-400" : ""}`}
          title={notificationsEnabled ? "Notifications enabled" : "Enable notifications"}
        >
          <Bell className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="rounded-full w-10 h-10"
        >
          {theme === "light" ? (
            <Moon className="h-5 w-5" />
          ) : (
            <Sun className="h-5 w-5" />
          )}
        </Button>
      </div>

      <div className="container max-w-6xl py-12 px-4">
        {/* Header */}
        <div className="flex items-center justify-center gap-3 mb-12">
          <span className="text-4xl">😎</span>
          <h1 className="text-3xl font-bold">Your Financial Overview</h1>
          <span className="text-4xl">😎</span>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 border-b border-border">
          <Button
            variant={activeTab === "portfolio" ? "default" : "ghost"}
            onClick={() => setActiveTab("portfolio")}
            className="rounded-b-none"
          >
            Portfolio
          </Button>
          <Button
            variant={activeTab === "watchlist" ? "default" : "ghost"}
            onClick={() => setActiveTab("watchlist")}
            className="rounded-b-none"
          >
            Watchlist
          </Button>
        </div>

        {/* Portfolio Tab */}
        {activeTab === "portfolio" && (
          <>
            {/* Input Form */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8 items-end">
              <div className="flex-1">
                <label className="block text-sm mb-2 text-muted-foreground">
                  Stock
                </label>
                <Input
                  type="text"
                  placeholder=""
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  className="w-full"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm mb-2 text-muted-foreground">
                  Quantity
                </label>
                <Input
                  type="number"
                  placeholder=""
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm mb-2 text-muted-foreground">
                  Bought At
                </label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder=""
                  value={boughtAt}
                  onChange={(e) => setBoughtAt(e.target.value)}
                  className="w-full"
                />
              </div>
              <Button onClick={handleAddStock} className="w-full sm:w-auto px-8">
                Add
              </Button>
            </div>

            {/* Pie/Bar Chart Section */}
            {stocks.length > 0 && (
              <div className="mb-12 p-6 border border-border rounded-lg bg-card">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold">Asset Allocation</h2>
                  <div className="flex gap-2">
                    <Button
                      variant={chartType === "pie" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleChartTypeChange("pie")}
                      className="flex items-center gap-2"
                    >
                      <PieChartIcon className="h-4 w-4" />
                      Pie Chart
                    </Button>
                    <Button
                      variant={chartType === "bar" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleChartTypeChange("bar")}
                      className="flex items-center gap-2"
                    >
                      <BarChart3 className="h-4 w-4" />
                      Bar Chart
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col lg:flex-row items-center justify-center gap-8">
                  <div className="w-full lg:w-1/2">
                    {chartType === "pie" ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {chartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value) => `$${(value as number).toFixed(2)}`}
                            contentStyle={{
                              backgroundColor: isDarkTheme ? "#1f2937" : "#ffffff",
                              border: `1px solid ${isDarkTheme ? "#374151" : "#e5e7eb"}`,
                              borderRadius: "0.375rem",
                              color: isDarkTheme ? "#f3f4f6" : "#111827",
                            }}
                          />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                          data={chartData}
                          margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={isDarkTheme ? "#374151" : "#e5e7eb"} />
                          <XAxis
                            dataKey="name"
                            angle={-45}
                            textAnchor="end"
                            height={80}
                            tick={{ fill: isDarkTheme ? "#9ca3af" : "#6b7280" }}
                          />
                          <YAxis
                            tick={{ fill: isDarkTheme ? "#9ca3af" : "#6b7280" }}
                            label={{ value: "Portfolio Value ($)", angle: -90, position: "insideLeft" }}
                          />
                          <Tooltip
                            formatter={(value) => `$${(value as number).toFixed(2)}`}
                            contentStyle={{
                              backgroundColor: isDarkTheme ? "#1f2937" : "#ffffff",
                              border: `1px solid ${isDarkTheme ? "#374151" : "#e5e7eb"}`,
                              borderRadius: "0.375rem",
                              color: isDarkTheme ? "#f3f4f6" : "#111827",
                            }}
                          />
                          <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>

                  <div className="w-full lg:w-1/2 space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-semibold text-lg">Portfolio Summary</h3>
                      <p className="text-sm text-muted-foreground">
                        Total Portfolio Value: <span className="font-bold text-foreground">${getTotalPortfolioValue().toFixed(2)}</span>
                      </p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium">Holdings:</h4>
                      <div className="space-y-1">
                        {stocks.map((stock, index) => {
                          const value = calculatePortfolioValue(stock);
                          const percentage = (value / getTotalPortfolioValue()) * 100;
                          return (
                            <div key={index} className="flex justify-between text-sm">
                              <span className="flex items-center gap-2">
                                <div
                                  className="w-3 h-3 rounded-full"
                                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                ></div>
                                {stock.symbol}
                              </span>
                              <span className="text-muted-foreground">{percentage.toFixed(1)}%</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* News Feed Section */}
            {(stocks.length > 0 || watchlist.length > 0) && news.length > 0 && (
              <div className="mb-12 p-6 border border-border rounded-lg bg-card">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <Newspaper className="h-5 w-5" />
                    <h2 className="text-xl font-semibold">Financial News</h2>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground">
                      Last updated: {formatRefreshTime(lastRefreshTime)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => refreshNews()}
                      disabled={isRefreshing}
                      className="flex items-center gap-2"
                    >
                      <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                      {isRefreshing ? "Refreshing..." : "Refresh"}
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  {news.slice(0, 5).map((article) => (
                    <div
                      key={article.id}
                      className={`border-b border-border pb-4 last:border-b-0 last:pb-0 hover:bg-muted/50 p-3 rounded transition-colors ${
                        article.isMajor ? "border-l-4 border-l-orange-500" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="inline-block px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100 text-xs font-semibold rounded">
                              {article.symbol}
                            </span>
                            {article.isMajor && (
                              <span className="inline-block px-2 py-1 bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-100 text-xs font-semibold rounded">
                                Major News
                              </span>
                            )}
                            <span className="text-xs text-muted-foreground">{formatDate(article.publishedAt)}</span>
                          </div>
                          <h3 className="font-semibold text-sm mb-1 line-clamp-2">{article.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">{article.description}</p>
                          <p className="text-xs text-muted-foreground mt-2">{article.source}</p>
                        </div>
                        <a
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-shrink-0 mt-1"
                        >
                          <ExternalLink className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stock List */}
            <div>
              <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
                <h2 className="text-xl font-semibold">Stock List</h2>
                {stocks.length > 0 && (
                  <div className="flex gap-2 flex-wrap">
                    <SortButton field="symbol" label="Symbol" />
                    <SortButton field="quantity" label="Quantity" />
                    <SortButton field="profitLoss" label="Profit/Loss" />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={exportToCSV}
                      className="flex items-center gap-2"
                    >
                      <Download className="h-4 w-4" />
                      Export CSV
                    </Button>
                  </div>
                )}
              </div>

              {/* Search Bar */}
              {stocks.length > 0 && (
                <div className="mb-6 relative">
                  <Input
                    type="text"
                    placeholder="Search by stock symbol (e.g., AAPL, GOOGL)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pr-10"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}

              {stocks.length === 0 ? (
                <p className="text-muted-foreground">No stocks added</p>
              ) : getFilteredAndSortedStocks().length === 0 ? (
                <p className="text-muted-foreground">
                  No stocks found matching "{searchQuery}"
                </p>
              ) : (
                <div className="space-y-6">
                  {getFilteredAndSortedStocks().map((stock, index) => {
                    const profitLoss = calculateProfitLoss(stock);
                    const isProfit = profitLoss >= 0;
                    const alert = priceAlerts.find((a) => a.symbol === stock.symbol);
                    const isAlertExpanded = expandedAlerts.has(stock.symbol);

                    return (
                      <div
                        key={index}
                        className="border-t border-border pt-4 first:border-t-0 first:pt-0"
                      >
                        <div className="space-y-1 text-sm mb-4">
                          <p>
                            <span className="font-medium">Symbol:</span> {stock.symbol}
                          </p>
                          <p>
                            <span className="font-medium">Quantity:</span> {stock.quantity}
                          </p>
                          <p>
                            <span className="font-medium">Purchase Price:</span>{" "}
                            {stock.purchasePrice.toFixed(2)}
                          </p>
                          <p>
                            <span className="font-medium">Current Price:</span>{" "}
                            {stock.currentPrice.toFixed(2)}
                          </p>
                          <p
                            className={
                              isProfit ? "text-green-600 dark:text-green-500" : "text-red-600 dark:text-red-500"
                            }
                          >
                            <span className="font-medium">Profit/Loss:</span>{" "}
                            {profitLoss.toFixed(2)}
                          </p>
                        </div>

                        {/* Price Alert Section */}
                        <div className="bg-muted/50 p-4 rounded-lg">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                              <span className="text-sm font-medium">Price Alert</span>
                            </div>
                            <div className="flex gap-2">
                              {alert && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRemovePriceAlert(stock.symbol)}
                                  className="text-red-600 hover:text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/20"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  const updated = new Set(expandedAlerts);
                                  if (updated.has(stock.symbol)) {
                                    updated.delete(stock.symbol);
                                  } else {
                                    updated.add(stock.symbol);
                                  }
                                  setExpandedAlerts(updated);
                                }}
                              >
                                {isAlertExpanded ? "Hide" : "Set Alert"}
                              </Button>
                            </div>
                          </div>

                          {alert && (
                            <div className="mb-3 p-2 bg-green-100 dark:bg-green-900/20 rounded text-sm">
                              <p className="text-green-800 dark:text-green-200">
                                Alert set: {alert.upperTarget && `Upper: $${alert.upperTarget.toFixed(2)}`}
                                {alert.upperTarget && alert.lowerTarget && " | "}
                                {alert.lowerTarget && `Lower: $${alert.lowerTarget.toFixed(2)}`}
                              </p>
                            </div>
                          )}

                          {isAlertExpanded && (
                            <div className="space-y-3">
                              <div>
                                <label className="block text-xs text-muted-foreground mb-1">
                                  Upper Target Price (optional)
                                </label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  placeholder="e.g., 200.00"
                                  value={alertUpperTarget[stock.symbol] || ""}
                                  onChange={(e) =>
                                    setAlertUpperTarget({
                                      ...alertUpperTarget,
                                      [stock.symbol]: e.target.value,
                                    })
                                  }
                                  className="w-full"
                                />
                              </div>
                              <div>
                                <label className="block text-xs text-muted-foreground mb-1">
                                  Lower Target Price (optional)
                                </label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  placeholder="e.g., 150.00"
                                  value={alertLowerTarget[stock.symbol] || ""}
                                  onChange={(e) =>
                                    setAlertLowerTarget({
                                      ...alertLowerTarget,
                                      [stock.symbol]: e.target.value,
                                    })
                                  }
                                  className="w-full"
                                />
                              </div>
                              <Button
                                size="sm"
                                onClick={() => handleSetPriceAlert(stock.symbol)}
                                className="w-full"
                              >
                                Set Price Alert
                              </Button>
                            </div>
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

        {/* Watchlist Tab */}
        {activeTab === "watchlist" && (
          <>
            {/* Add to Watchlist Form */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 items-end">
              <div className="flex-1">
                <label className="block text-sm mb-2 text-muted-foreground">
                  Stock Symbol
                </label>
                <Input
                  type="text"
                  placeholder="e.g., TSLA, MSFT"
                  value={watchlistSymbol}
                  onChange={(e) => setWatchlistSymbol(e.target.value)}
                  className="w-full"
                />
              </div>
              <Button onClick={handleAddToWatchlist} className="w-full sm:w-auto px-8">
                Add to Watchlist
              </Button>
            </div>

            {/* Watchlist Items */}
            <div>
              <h2 className="text-xl font-semibold mb-6">My Watchlist</h2>

              {watchlist.length === 0 ? (
                <p className="text-muted-foreground">No stocks in your watchlist</p>
              ) : (
                <div className="space-y-4">
                  {watchlist.map((item, index) => {
                    const { change, changePercent } = getPriceChange(item);
                    const isUp = change >= 0;
                    const alert = priceAlerts.find((a) => a.symbol === item.symbol);
                    const isAlertExpanded = expandedAlerts.has(item.symbol);

                    return (
                      <div
                        key={index}
                        className="border border-border rounded-lg p-4 bg-card hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-semibold">{item.symbol}</h3>
                              <div className="flex items-center gap-1">
                                {isUp ? (
                                  <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                                ) : (
                                  <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
                                )}
                                <span
                                  className={
                                    isUp
                                      ? "text-green-600 dark:text-green-400 font-semibold"
                                      : "text-red-600 dark:text-red-400 font-semibold"
                                  }
                                >
                                  {isUp ? "+" : ""}{changePercent.toFixed(2)}%
                                </span>
                              </div>
                            </div>
                            <p className="text-2xl font-bold">${item.currentPrice.toFixed(2)}</p>
                            <p className="text-sm text-muted-foreground">
                              Added {new Date(item.addedDate).toLocaleDateString()}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveFromWatchlist(item.symbol)}
                            className="text-muted-foreground hover:text-red-600 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        {/* Price Alert Section for Watchlist */}
                        <div className="bg-muted/50 p-4 rounded-lg">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                              <span className="text-sm font-medium">Price Alert</span>
                            </div>
                            <div className="flex gap-2">
                              {alert && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRemovePriceAlert(item.symbol)}
                                  className="text-red-600 hover:text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/20"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  const updated = new Set(expandedAlerts);
                                  if (updated.has(item.symbol)) {
                                    updated.delete(item.symbol);
                                  } else {
                                    updated.add(item.symbol);
                                  }
                                  setExpandedAlerts(updated);
                                }}
                              >
                                {isAlertExpanded ? "Hide" : "Set Alert"}
                              </Button>
                            </div>
                          </div>

                          {alert && (
                            <div className="mb-3 p-2 bg-green-100 dark:bg-green-900/20 rounded text-sm">
                              <p className="text-green-800 dark:text-green-200">
                                Alert set: {alert.upperTarget && `Upper: $${alert.upperTarget.toFixed(2)}`}
                                {alert.upperTarget && alert.lowerTarget && " | "}
                                {alert.lowerTarget && `Lower: $${alert.lowerTarget.toFixed(2)}`}
                              </p>
                            </div>
                          )}

                          {isAlertExpanded && (
                            <div className="space-y-3">
                              <div>
                                <label className="block text-xs text-muted-foreground mb-1">
                                  Upper Target Price (optional)
                                </label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  placeholder="e.g., 200.00"
                                  value={alertUpperTarget[item.symbol] || ""}
                                  onChange={(e) =>
                                    setAlertUpperTarget({
                                      ...alertUpperTarget,
                                      [item.symbol]: e.target.value,
                                    })
                                  }
                                  className="w-full"
                                />
                              </div>
                              <div>
                                <label className="block text-xs text-muted-foreground mb-1">
                                  Lower Target Price (optional)
                                </label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  placeholder="e.g., 150.00"
                                  value={alertLowerTarget[item.symbol] || ""}
                                  onChange={(e) =>
                                    setAlertLowerTarget({
                                      ...alertLowerTarget,
                                      [item.symbol]: e.target.value,
                                    })
                                  }
                                  className="w-full"
                                />
                              </div>
                              <Button
                                size="sm"
                                onClick={() => handleSetPriceAlert(item.symbol)}
                                className="w-full"
                              >
                                Set Price Alert
                              </Button>
                            </div>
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
      </div>
    </div>
  );
}
