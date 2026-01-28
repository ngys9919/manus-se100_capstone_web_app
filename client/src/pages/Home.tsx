import { Input } from "@/components/ui/input";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/_core/hooks/useAuth";
import ConfirmationModal from "@/components/ConfirmationModal";
import { Moon, Sun, ArrowUpDown, X, Download, BarChart3, PieChart as PieChartIcon, ExternalLink, Newspaper, RefreshCw, Bell, AlertCircle, Trash2, Star, TrendingUp, TrendingDown, MessageSquare, Filter, LineChart as LineChartIcon, Activity, Target } from "lucide-react";
import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from "recharts";
import { calculatePortfolioMetrics, generatePerformanceData, PortfolioMetrics, PerformanceData } from "@/lib/analytics";
import AnalyticsDashboard from "@/components/AnalyticsDashboard";
import { generateBenchmarkData, calculateBenchmarkMetrics, BenchmarkComparison as BenchmarkComparisonData, BenchmarkMetrics, BenchmarkIndex, getAvailableIndices, DateRange } from "@/lib/benchmarkComparison";
import BenchmarkComparisonComponent from "@/components/BenchmarkComparisonChart";
import BenchmarkSelector from "@/components/BenchmarkSelector";
import DateRangeSelector from "@/components/DateRangeSelector";
import { getStockPrice, getIndexData } from "@/lib/apiService";
import { toast } from "sonner";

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
  category: "stock" | "sector" | "market";
  sentiment: "positive" | "negative" | "neutral";
}

type SortField = "symbol" | "quantity" | "purchasePrice" | "currentPrice" | "profitLoss" | null;
type SortOrder = "asc" | "desc";
type ChartType = "pie" | "bar";
type TabType = "portfolio" | "watchlist" | "analytics" | "benchmark";
type NewsCategory = "all" | "stock" | "sector" | "market";
type NewsSentiment = "positive" | "negative" | "neutral";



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

// Sentiment analysis keywords
const POSITIVE_KEYWORDS = [
  "strong",
  "growth",
  "positive",
  "gains",
  "surge",
  "rally",
  "upgrade",
  "record",
  "beat",
  "outperform",
  "partnership",
  "acquisition",
  "breakthrough",
  "confidence",
  "innovative",
  "milestone",
];

const NEGATIVE_KEYWORDS = [
  "decline",
  "loss",
  "downgrade",
  "bankruptcy",
  "scandal",
  "lawsuit",
  "challenge",
  "risk",
  "weak",
  "fall",
  "drop",
  "regulatory",
  "concern",
  "negative",
  "impact",
];

// Sentiment analysis function
const analyzeSentiment = (title: string, description: string): NewsSentiment => {
  const text = (title + " " + description).toLowerCase();
  let positiveScore = 0;
  let negativeScore = 0;

  POSITIVE_KEYWORDS.forEach((keyword) => {
    if (text.includes(keyword)) positiveScore++;
  });

  NEGATIVE_KEYWORDS.forEach((keyword) => {
    if (text.includes(keyword)) negativeScore++;
  });

  if (positiveScore > negativeScore) return "positive";
  if (negativeScore > positiveScore) return "negative";
  return "neutral";
};

// Simple hash function to create stable IDs based on content
const createStableId = (content: string): string => {
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
};

// Mock financial news data - in production, this would come from a real API
const generateMockNews = (symbols: string[]): NewsArticle[] => {
  const stockNewsTemplates = [
    {
      title: "{symbol} announces strong quarterly earnings",
      description: "The company reported better-than-expected earnings for the quarter, driving investor confidence.",
      source: "Financial Times",
      isMajor: true,
      sentiment: "positive" as const,
    },
    {
      title: "{symbol} stock rises on new product launch",
      description: "Investors respond positively to the announcement of innovative new products in the pipeline.",
      source: "Bloomberg",
      isMajor: false,
      sentiment: "positive" as const,
    },
    {
      title: "Analyst upgrades {symbol} to buy rating",
      description: "A major investment bank upgraded the stock, citing strong fundamentals and growth potential.",
      source: "Reuters",
      isMajor: true,
      sentiment: "positive" as const,
    },
    {
      title: "{symbol} partners with industry leader",
      description: "Strategic partnership announced to expand market reach and capabilities.",
      source: "Yahoo Finance",
      isMajor: true,
      sentiment: "positive" as const,
    },
  ];

  const sectorNewsTemplates = [
    {
      title: "Tech sector rallies on positive economic data",
      description: "Technology stocks surge as new economic indicators suggest strong growth ahead.",
      source: "CNBC",
      isMajor: false,
      sentiment: "positive" as const,
    },
    {
      title: "Energy sector faces regulatory challenges",
      description: "New regulations could impact profitability of energy companies.",
      source: "Financial Times",
      isMajor: false,
      sentiment: "negative" as const,
    },
  ];

  const marketNewsTemplates = [
    {
      title: "Market hits new all-time high",
      description: "Major indices reach record levels as investor sentiment remains strong.",
      source: "MarketWatch",
      isMajor: true,
      sentiment: "positive" as const,
    },
    {
      title: "Federal Reserve signals interest rate decision",
      description: "Central bank officials hint at potential policy changes in upcoming meetings.",
      source: "Wall Street Journal",
      isMajor: true,
      sentiment: "neutral" as const,
    },
  ];

  const articles: NewsArticle[] = [];
  const usedStockTemplates = new Set<number>();
  const usedSectorTemplates = new Set<number>();
  const usedMarketTemplates = new Set<number>();

  // Generate stock-specific news (one per symbol)
  for (const symbol of symbols) {
    let randomIndex = Math.floor(Math.random() * stockNewsTemplates.length);
    while (usedStockTemplates.has(randomIndex) && usedStockTemplates.size < stockNewsTemplates.length) {
      randomIndex = Math.floor(Math.random() * stockNewsTemplates.length);
    }
    usedStockTemplates.add(randomIndex);

    const template = stockNewsTemplates[randomIndex];
    const title = template.title.replace("{symbol}", symbol);
    const stableId = createStableId(`${symbol}-${title}-${template.source}`);
    // Generate stable timestamp based on article content
    const daysAgo = Math.abs(parseInt(stableId, 36)) % 7;
    const publishedAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

    articles.push({
      id: stableId,
      title,
      description: template.description,
      url: `https://example.com/news/${symbol}`,
      source: template.source,
      publishedAt,
      symbol: symbol,
      isMajor: template.isMajor,
      category: "stock",
      sentiment: template.sentiment,
    });
  }

  // Add sector news
  for (let i = 0; i < 2 && i < sectorNewsTemplates.length; i++) {
    let randomIndex = Math.floor(Math.random() * sectorNewsTemplates.length);
    while (usedSectorTemplates.has(randomIndex) && usedSectorTemplates.size < sectorNewsTemplates.length) {
      randomIndex = Math.floor(Math.random() * sectorNewsTemplates.length);
    }
    usedSectorTemplates.add(randomIndex);

    const template = sectorNewsTemplates[randomIndex];
    const stableId = createStableId(`sector-${template.title}-${template.source}`);
    // Generate stable timestamp based on article content
    const daysAgo = (Math.abs(parseInt(stableId, 36)) + i) % 7;
    const publishedAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

    articles.push({
      id: stableId,
      title: template.title,
      description: template.description,
      url: `https://example.com/news/sector`,
      source: template.source,
      publishedAt,
      symbol: "MARKET",
      isMajor: template.isMajor,
      category: "sector",
      sentiment: template.sentiment,
    });
  }

  // Add market news
  for (let i = 0; i < 2 && i < marketNewsTemplates.length; i++) {
    let randomIndex = Math.floor(Math.random() * marketNewsTemplates.length);
    while (usedMarketTemplates.has(randomIndex) && usedMarketTemplates.size < marketNewsTemplates.length) {
      randomIndex = Math.floor(Math.random() * marketNewsTemplates.length);
    }
    usedMarketTemplates.add(randomIndex);

    const template = marketNewsTemplates[randomIndex];
    const stableId = createStableId(`market-${template.title}-${template.source}`);
    // Generate stable timestamp based on article content
    const daysAgo = (Math.abs(parseInt(stableId, 36)) + i) % 7;
    const publishedAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

    articles.push({
      id: stableId,
      title: template.title,
      description: template.description,
      url: `https://example.com/news/market`,
      source: template.source,
      publishedAt,
      symbol: "MARKET",
      isMajor: template.isMajor,
      category: "market",
      sentiment: template.sentiment,
    });
  }

  return articles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
};

// Fallback prices for when API is unavailable
const FALLBACK_PRICES: Record<string, number> = {
  AAPL: 145.02,
  GOOGL: 1044.80,
  MSFT: 420.50,
  TSLA: 86.53,
  AMZN: 195.75,
  META: 520.30,
  NVDA: 875.20,
  NFLX: 285.40,
};

const getCurrentPrice = (symbol: string): number => {
  return FALLBACK_PRICES[symbol] || Math.random() * 500 + 50;
};

// Async function to fetch real stock price from API
const fetchRealStockPrice = async (symbol: string): Promise<number | null> => {
  try {
    const priceData = await getStockPrice(symbol);
    return priceData ? priceData.price : null;
  } catch (error) {
    console.error(`Error fetching real price for ${symbol}:`, error);
    return null;
  }
};

export default function Home() {
  // The userAuth hooks provides authentication state
  // To implement login/logout functionality, simply call logout() or redirect to getLoginUrl()
  let { user, loading, error, isAuthenticated, logout } = useAuth();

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
  const [newsCategory, setNewsCategory] = useState<NewsCategory>("all");
  const [portfolioMetrics, setPortfolioMetrics] = useState<PortfolioMetrics | null>(null);
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([]);
  const [benchmarkData, setBenchmarkData] = useState<BenchmarkComparisonData[]>([]);
  const [benchmarkMetrics, setBenchmarkMetrics] = useState<BenchmarkMetrics | null>(null);
  const [selectedBenchmark, setSelectedBenchmark] = useState<BenchmarkIndex>("sp500");
  const [selectedDateRange, setSelectedDateRange] = useState<DateRange>("YTD");
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; symbol: string; type: "remove" | "removeWatchlist" } | null>(null);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedStocks = localStorage.getItem("stocks");
    const savedWatchlist = localStorage.getItem("watchlist");
    const savedAlerts = localStorage.getItem("priceAlerts");
    const savedNotifications = localStorage.getItem("notificationsEnabled");
    const savedChartType = localStorage.getItem("chartType");
    const savedNewsCategory = localStorage.getItem("newsCategory");

    if (savedStocks) setStocks(JSON.parse(savedStocks));
    if (savedWatchlist) setWatchlist(JSON.parse(savedWatchlist));
    if (savedAlerts) setPriceAlerts(JSON.parse(savedAlerts));
    if (savedNotifications) setNotificationsEnabled(JSON.parse(savedNotifications));
    if (savedChartType) setChartType(JSON.parse(savedChartType));
    if (savedNewsCategory) setNewsCategory(JSON.parse(savedNewsCategory));

    // Request notification permission
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // Fetch real stock prices from API
  useEffect(() => {
    const updateStockPrices = async () => {
      if (stocks.length === 0) return;
      
      const updatedStocks = await Promise.all(
        stocks.map(async (stock) => {
          const realPrice = await fetchRealStockPrice(stock.symbol);
          return {
            ...stock,
            currentPrice: realPrice ?? stock.currentPrice,
          };
        })
      );
      
      setStocks(updatedStocks);
    };
    
    // Fetch prices immediately and then every 5 minutes
    updateStockPrices();
    const interval = setInterval(updateStockPrices, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [stocks.length]);

  // Save stocks to localStorage
  useEffect(() => {
    localStorage.setItem("stocks", JSON.stringify(stocks));
  }, [stocks]);

  // Fetch real watchlist prices from API
  useEffect(() => {
    const updateWatchlistPrices = async () => {
      if (watchlist.length === 0) return;
      
      const updatedWatchlist = await Promise.all(
        watchlist.map(async (item) => {
          const realPrice = await fetchRealStockPrice(item.symbol);
          return {
            ...item,
            previousPrice: item.currentPrice,
            currentPrice: realPrice ?? item.currentPrice,
          };
        })
      );
      
      setWatchlist(updatedWatchlist);
    };
    
    // Fetch prices immediately and then every 5 minutes
    updateWatchlistPrices();
    const interval = setInterval(updateWatchlistPrices, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [watchlist.length]);

  // Save watchlist to localStorage
  useEffect(() => {
    localStorage.setItem("watchlist", JSON.stringify(watchlist));
  }, [watchlist.length]);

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

  // Save news category preference
  useEffect(() => {
    localStorage.setItem("newsCategory", JSON.stringify(newsCategory));
  }, [newsCategory]);

  // Generate news when stocks or watchlist changes
  useEffect(() => {
    const allSymbols = [...stocks.map((s) => s.symbol), ...watchlist.map((w) => w.symbol)];
    if (allSymbols.length > 0) {
      setNewsArticles(generateMockNews(allSymbols));
    }
  }, [stocks, watchlist]);

  // Check price alerts when stocks, watchlist, or alerts change
  useEffect(() => {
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
  }, [stocks.length, watchlist.length, priceAlerts.length, notificationsEnabled]);

  // Check for major news and send notifications
  useEffect(() => {
    newsArticles.forEach((article) => {
      if (article.isMajor && notificationsEnabled) {
        sendNotification(`${article.symbol} News: ${article.title}`, article.description);
      }
    });
  }, [newsArticles, notificationsEnabled]);

  // Calculate portfolio metrics
  useEffect(() => {
    if (stocks.length > 0) {
      const metrics = calculatePortfolioMetrics(stocks);
      const performance = generatePerformanceData(stocks);
      setPortfolioMetrics(metrics);
      setPerformanceData(performance);
      
      const benchmark = generateBenchmarkData(performance, selectedBenchmark, selectedDateRange);
      const benchmarkMetricsData = calculateBenchmarkMetrics(performance, metrics, selectedBenchmark, selectedDateRange);
      setBenchmarkData(benchmark);
      setBenchmarkMetrics(benchmarkMetricsData);
    } else {
      setPortfolioMetrics(null);
      setPerformanceData([]);
      setBenchmarkData([]);
      setBenchmarkMetrics(null);
    }
  }, [stocks, selectedBenchmark, selectedDateRange]);

  const sendNotification = (title: string, body: string) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body, icon: "😎" });
    }
  };

  const handleAddStock = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const symbol = (formData.get("stock") as string).toUpperCase();
    const quantity = parseFloat(formData.get("quantity") as string);
    const purchasePrice = parseFloat(formData.get("purchasePrice") as string);

    if (symbol && quantity > 0 && purchasePrice > 0) {
      const existingStock = stocks.find((s) => s.symbol === symbol);
      
      if (existingStock) {
        // Calculate weighted average purchase price
        const totalCost = existingStock.quantity * existingStock.purchasePrice + quantity * purchasePrice;
        const newTotalQuantity = existingStock.quantity + quantity;
        const weightedAvgPrice = totalCost / newTotalQuantity;
        
        setStocks(
          stocks.map((s) =>
            s.symbol === symbol
              ? { ...s, quantity: newTotalQuantity, purchasePrice: weightedAvgPrice }
              : s
          )
        );
        
        // Show toast notification for merged stock
        toast.success(`${symbol} merged! Added ${quantity} shares at $${purchasePrice.toFixed(2)}. New average price: $${weightedAvgPrice.toFixed(2)}`);
      } else {
        const newStock: Stock = {
          symbol,
          quantity,
          purchasePrice,
          currentPrice: getCurrentPrice(symbol),
        };
        setStocks([...stocks, newStock]);
        
        // Show toast notification for new stock
        toast.success(`${symbol} added! ${quantity} shares at $${purchasePrice.toFixed(2)}`);
      }
      e.currentTarget.reset();
    } else {
      toast.error("Please enter valid stock symbol, quantity, and purchase price");
    }
  };

  const handleAddToWatchlist = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const symbol = (formData.get("watchlistSymbol") as string).toUpperCase();

    if (symbol && !watchlist.find((w) => w.symbol === symbol)) {
      const currentPrice = getCurrentPrice(symbol);
      const newItem: WatchlistItem = {
        symbol,
        currentPrice,
        previousPrice: currentPrice,
        addedDate: new Date().toISOString().split("T")[0],
      };
      setWatchlist([...watchlist, newItem]);
      e.currentTarget.reset();
    }
  };

  const handleRemoveStock = (symbol: string) => {
    setConfirmModal({ isOpen: true, symbol, type: "remove" });
  };

  const confirmRemoveStock = (symbol: string) => {
    setStocks(stocks.filter((s) => s.symbol !== symbol));
    setPriceAlerts(priceAlerts.filter((a) => a.symbol !== symbol));
    setConfirmModal(null);
  };

  const handleRemoveFromWatchlist = (symbol: string) => {
    setConfirmModal({ isOpen: true, symbol, type: "removeWatchlist" });
  };

  const confirmRemoveFromWatchlist = (symbol: string) => {
    setWatchlist(watchlist.filter((w) => w.symbol !== symbol));
    setPriceAlerts(priceAlerts.filter((a) => a.symbol !== symbol));
    setConfirmModal(null);
  };

  const handleConfirmModalAction = () => {
    if (!confirmModal) return;
    if (confirmModal.type === "remove") {
      confirmRemoveStock(confirmModal.symbol);
    } else if (confirmModal.type === "removeWatchlist") {
      confirmRemoveFromWatchlist(confirmModal.symbol);
    }
  };

  const handleSetPriceAlert = (symbol: string, upperTarget?: number, lowerTarget?: number) => {
    const existing = priceAlerts.find((a) => a.symbol === symbol);
    if (existing) {
      setPriceAlerts(priceAlerts.map((a) => (a.symbol === symbol ? { symbol, upperTarget, lowerTarget } : a)));
    } else {
      setPriceAlerts([...priceAlerts, { symbol, upperTarget, lowerTarget }]);
    }
  };

  const handleRemovePriceAlert = (symbol: string) => {
    setPriceAlerts(priceAlerts.filter((a) => a.symbol !== symbol));
  };

  const handleExportCSV = () => {
    const headers = ["Symbol", "Quantity", "Purchase Price", "Current Price", "Profit/Loss"];
    const rows = stocks.map((s) => [
      s.symbol,
      s.quantity,
      s.purchasePrice.toFixed(2),
      s.currentPrice.toFixed(2),
      (s.currentPrice * s.quantity - s.purchasePrice * s.quantity).toFixed(2),
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `portfolio_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  const handleRefreshNews = () => {
    const allSymbols = [...stocks.map((s) => s.symbol), ...watchlist.map((w) => w.symbol)];
    if (allSymbols.length > 0) {
      setNewsArticles(generateMockNews(allSymbols));
      setLastRefreshTime(new Date());
    }
  };

  const handleAddNote = (symbol: string, note: string, isWatchlist: boolean = false) => {
    if (isWatchlist) {
      setWatchlist(watchlist.map((w) => (w.symbol === symbol ? { ...w, notes: note } : w)));
    } else {
      setStocks(stocks.map((s) => (s.symbol === symbol ? { ...s, notes: note } : s)));
    }
  };

  const getSortedStocks = () => {
    let sorted = [...stocks];

    if (searchQuery) {
      sorted = sorted.filter((s) => s.symbol.toUpperCase().includes(searchQuery.toUpperCase()));
    }

    if (sortField) {
      sorted.sort((a, b) => {
        let aVal: string | number = 0;
        let bVal: string | number = 0;

        if (sortField === "symbol") {
          aVal = a.symbol;
          bVal = b.symbol;
        } else if (sortField === "quantity") {
          aVal = a.quantity;
          bVal = b.quantity;
        } else if (sortField === "purchasePrice") {
          aVal = a.purchasePrice;
          bVal = b.purchasePrice;
        } else if (sortField === "currentPrice") {
          aVal = a.currentPrice;
          bVal = b.currentPrice;
        } else if (sortField === "profitLoss") {
          aVal = a.currentPrice * a.quantity - a.purchasePrice * a.quantity;
          bVal = b.currentPrice * b.quantity - b.purchasePrice * b.quantity;
        }

        if (typeof aVal === "string" && typeof bVal === "string") {
          return sortOrder === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        }

        const aNum = typeof aVal === "number" ? aVal : 0;
        const bNum = typeof bVal === "number" ? bVal : 0;
        return sortOrder === "asc" ? aNum - bNum : bNum - aNum;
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

  const getFilteredNews = () => {
    if (newsCategory === "all") {
      return newsArticles;
    }
    return newsArticles.filter((article) => article.category === newsCategory);
  };

  const sortedStocks = getSortedStocks();
  const chartData = getChartData();
  const totalValue = getTotalPortfolioValue();
  const filteredNews = getFilteredNews();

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
          <button
            onClick={() => setActiveTab("analytics")}
            className={`px-4 py-3 font-semibold transition-colors ${activeTab === "analytics" ? (theme === "dark" ? "text-blue-400 border-b-2 border-blue-400" : "text-blue-600 border-b-2 border-blue-600") : theme === "dark" ? "text-gray-400 hover:text-gray-200" : "text-gray-600 hover:text-gray-900"}`}
          >
            Analytics
          </button>
          <button
            onClick={() => setActiveTab("benchmark")}
            className={`px-4 py-3 font-semibold transition-colors ${activeTab === "benchmark" ? (theme === "dark" ? "text-blue-400 border-b-2 border-blue-400" : "text-blue-600 border-b-2 border-blue-600") : theme === "dark" ? "text-gray-400 hover:text-gray-200" : "text-gray-600 hover:text-gray-900"}`}
          >
            Benchmark
          </button>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Portfolio Tab */}
        {activeTab === "portfolio" && (
          <>
            {/* Input Form */}
            <div className={`rounded-lg p-6 mb-8 ${theme === "dark" ? "bg-gray-800" : "bg-white"}`}>
              <form onSubmit={handleAddStock}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Stock</label>
                    <Input name="stock" placeholder="e.g., AAPL, GOOGL" className={theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : ""} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Quantity</label>
                    <Input name="quantity" type="number" placeholder="e.g., 10" className={theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : ""} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Bought At</label>
                    <Input name="purchasePrice" type="number" step="0.01" placeholder="e.g., 150.00" className={theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : ""} />
                  </div>
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                  Add
                </button>
              </form>
            </div>

            {/* Asset Allocation */}
            {stocks.length > 0 && (
              <div className={`rounded-lg p-6 mb-8 ${theme === "dark" ? "bg-gray-800" : "bg-white"}`}>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">Asset Allocation</h2>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setChartType("pie")}
                      className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${chartType === "pie" ? (theme === "dark" ? "bg-blue-600 text-white" : "bg-blue-500 text-white") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                    >
                      <PieChartIcon size={16} />
                      Pie Chart
                    </button>
                    <button
                      onClick={() => setChartType("bar")}
                      className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${chartType === "bar" ? (theme === "dark" ? "bg-blue-600 text-white" : "bg-blue-500 text-white") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                    >
                      <BarChart3 size={16} />
                      Bar Chart
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2">
                    {chartType === "pie" ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie data={chartData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name} $${value.toFixed(0)}`} outerRadius={100} fill="#8884d8" dataKey="value">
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
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip formatter={(value) => `$${(value as number).toFixed(2)}`} />
                          <Bar dataKey="value" fill="#3b82f6" />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-bold mb-4">Portfolio Summary</h3>
                    <div className={`p-4 rounded-lg ${theme === "dark" ? "bg-gray-700" : "bg-gray-100"}`}>
                      <p className="text-sm text-gray-500 mb-2">Total Portfolio Value</p>
                      <p className="text-3xl font-bold mb-6">${totalValue.toFixed(2)}</p>

                      <p className="text-sm font-semibold mb-3">Holdings:</p>
                      <div className="space-y-2">
                        {stocks.map((stock) => {
                          const value = stock.currentPrice * stock.quantity;
                          const percentage = ((value / totalValue) * 100).toFixed(1);
                          return (
                            <div key={stock.symbol} className="flex justify-between text-sm">
                              <span className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: COLORS[stocks.indexOf(stock) % COLORS.length] }}></div>
                                {stock.symbol}
                              </span>
                              <span>{percentage}%</span>
                            </div>
                          );
                        })}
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

                {/* News Category Filter */}
                <div className="mb-6 flex flex-wrap gap-2">
                  <button
                    onClick={() => setNewsCategory("all")}
                    className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${newsCategory === "all" ? (theme === "dark" ? "bg-blue-600 text-white" : "bg-blue-500 text-white") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                  >
                    <Filter size={16} />
                    All News
                  </button>
                  <button
                    onClick={() => setNewsCategory("stock")}
                    className={`px-4 py-2 rounded-lg font-semibold transition-colors ${newsCategory === "stock" ? (theme === "dark" ? "bg-blue-600 text-white" : "bg-blue-500 text-white") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                  >
                    Stock-Specific
                  </button>
                  <button
                    onClick={() => setNewsCategory("sector")}
                    className={`px-4 py-2 rounded-lg font-semibold transition-colors ${newsCategory === "sector" ? (theme === "dark" ? "bg-blue-600 text-white" : "bg-blue-500 text-white") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                  >
                    Sector
                  </button>
                  <button
                    onClick={() => setNewsCategory("market")}
                    className={`px-4 py-2 rounded-lg font-semibold transition-colors ${newsCategory === "market" ? (theme === "dark" ? "bg-blue-600 text-white" : "bg-blue-500 text-white") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                  >
                    Market-Wide
                  </button>
                </div>

                <div className="space-y-4">
                  {filteredNews.slice(0, 5).map((article) => (
                    <div key={article.id} className={`p-4 rounded-lg border-l-4 ${article.sentiment === "positive" ? (theme === "dark" ? "border-green-500 bg-green-900 bg-opacity-20" : "border-green-500 bg-green-50") : article.sentiment === "negative" ? (theme === "dark" ? "border-red-500 bg-red-900 bg-opacity-20" : "border-red-500 bg-red-50") : theme === "dark" ? "border-gray-600 bg-gray-700" : "border-gray-300 bg-gray-50"}`}>
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-blue-600">{article.symbol}</span>
                          {article.isMajor && <span className="bg-orange-500 text-white text-xs px-2 py-1 rounded">Major News</span>}
                          <span className={`text-xs px-2 py-1 rounded ${article.category === "stock" ? "bg-blue-200 text-blue-800" : article.category === "sector" ? "bg-purple-200 text-purple-800" : "bg-green-200 text-green-800"}`}>
                            {article.category === "stock" ? "Stock" : article.category === "sector" ? "Sector" : "Market"}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded font-semibold ${article.sentiment === "positive" ? "bg-green-200 text-green-800" : article.sentiment === "negative" ? "bg-red-200 text-red-800" : "bg-gray-200 text-gray-800"}`}>
                            {article.sentiment === "positive" ? "Positive" : article.sentiment === "negative" ? "Negative" : "Neutral"}
                          </span>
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
                          if (sortField === "purchasePrice") {
                            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                          } else {
                            setSortField("purchasePrice");
                            setSortOrder("asc");
                          }
                        }}
                        className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${sortField === "purchasePrice" ? (theme === "dark" ? "bg-blue-600 text-white" : "bg-blue-500 text-white") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                      >
                        Bought At
                        {sortField === "purchasePrice" && <ArrowUpDown size={16} />}
                      </button>
                      <button
                        onClick={() => {
                          if (sortField === "currentPrice") {
                            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                          } else {
                            setSortField("currentPrice");
                            setSortOrder("asc");
                          }
                        }}
                        className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${sortField === "currentPrice" ? (theme === "dark" ? "bg-blue-600 text-white" : "bg-blue-500 text-white") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                      >
                        Current Price
                        {sortField === "currentPrice" && <ArrowUpDown size={16} />}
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
                      <button
                        onClick={handleExportCSV}
                        className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                      >
                        <Download size={16} />
                        Export CSV
                      </button>
                    </div>

                    <div className="relative">
                      <Input
                        placeholder="Search by symbol..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`${theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : ""} pr-10`}
                      />
                      {searchQuery && (
                        <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700">
                          <X size={18} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Stock Cards */}
                  <div className="space-y-4">
                    {sortedStocks.map((stock, index) => {
                      const profitLoss = stock.currentPrice * stock.quantity - stock.purchasePrice * stock.quantity;
                      const profitLossPercent = ((profitLoss / (stock.purchasePrice * stock.quantity)) * 100).toFixed(2);
                      const alert = priceAlerts.find((a) => a.symbol === stock.symbol);

                      return (
                        <div key={`${stock.symbol}-${index}`} className={`p-4 rounded-lg border ${profitLoss >= 0 ? (theme === "dark" ? "border-green-600 bg-green-900 bg-opacity-20" : "border-green-300 bg-green-50") : theme === "dark" ? "border-red-600 bg-red-900 bg-opacity-20" : "border-red-300 bg-red-50"}`}>
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h3 className="text-lg font-bold">{stock.symbol}</h3>
                              <p className="text-sm text-gray-500">{stock.quantity} shares @ ${stock.purchasePrice.toFixed(2)}</p>
                            </div>
                            <button onClick={() => handleRemoveStock(stock.symbol)} title={`Remove ${stock.symbol} from portfolio`} className="text-red-600 hover:text-red-800 dark:hover:text-red-400 transition-colors">
                              <Trash2 size={20} />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-4 mb-3">
                            <div>
                              <p className="text-sm text-gray-500">Current Price</p>
                              <p className="text-xl font-bold">${stock.currentPrice.toFixed(2)}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Profit/Loss</p>
                              <p className={`text-xl font-bold ${profitLoss >= 0 ? "text-green-600" : "text-red-600"}`}>
                                ${profitLoss.toFixed(2)} ({profitLossPercent}%)
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 mb-3">
                            <button
                              onClick={() => {
                                const upperTarget = prompt("Enter upper target price (or leave empty):");
                                const lowerTarget = prompt("Enter lower target price (or leave empty):");
                                handleSetPriceAlert(stock.symbol, upperTarget ? parseFloat(upperTarget) : undefined, lowerTarget ? parseFloat(lowerTarget) : undefined);
                              }}
                              className={`px-3 py-1 rounded text-sm font-semibold transition-colors ${alert ? (theme === "dark" ? "bg-green-700 text-white" : "bg-green-200 text-green-800") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                            >
                              {alert ? `Alert Set: ${alert.upperTarget ? `↑$${alert.upperTarget}` : ""} ${alert.lowerTarget ? `↓$${alert.lowerTarget}` : ""}` : "Set Alert"}
                            </button>
                            {alert && (
                              <button onClick={() => handleRemovePriceAlert(stock.symbol)} className="text-red-600 hover:text-red-800">
                                <Trash2 size={16} />
                              </button>
                            )}

                            <button
                              onClick={() => setExpandedNotes(expandedNotes === stock.symbol ? null : stock.symbol)}
                              className={`px-3 py-1 rounded text-sm font-semibold transition-colors flex items-center gap-1 ${stock.notes ? (theme === "dark" ? "bg-blue-700 text-white" : "bg-blue-200 text-blue-800") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                            >
                              <MessageSquare size={14} />
                              {stock.notes ? "Edit Notes" : "Add Notes"}
                            </button>
                          </div>

                          {expandedNotes === stock.symbol && (
                            <div className="mb-3">
                              <textarea
                                value={stock.notes || ""}
                                onChange={(e) => handleAddNote(stock.symbol, e.target.value, false)}
                                placeholder="Add personal notes about this stock..."
                                className={`w-full p-2 rounded border ${theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300"}`}
                                rows={3}
                              />
                              <button
                                onClick={() => setExpandedNotes(null)}
                                className="mt-2 px-3 py-1 bg-blue-600 text-white rounded text-sm font-semibold hover:bg-blue-700"
                              >
                                Done
                              </button>
                            </div>
                          )}

                          {stock.notes && expandedNotes !== stock.symbol && (
                            <div className={`p-2 rounded text-sm ${theme === "dark" ? "bg-gray-700" : "bg-gray-100"}`}>{stock.notes}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {/* Watchlist Tab */}
        {activeTab === "watchlist" && (
          <>
            {/* Watchlist Form */}
            <div className={`rounded-lg p-6 mb-8 ${theme === "dark" ? "bg-gray-800" : "bg-white"}`}>
              <form onSubmit={handleAddToWatchlist}>
                <div className="flex gap-4 mb-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium mb-2">Stock Symbol</label>
                    <Input name="watchlistSymbol" placeholder="e.g., TSLA, MSFT" className={theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : ""} />
                  </div>
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                  Add to Watchlist
                </button>
              </form>
            </div>

            {/* Watchlist Items */}
            <div className={`rounded-lg p-6 ${theme === "dark" ? "bg-gray-800" : "bg-white"}`}>
              <h2 className="text-2xl font-bold mb-6">My Watchlist</h2>

              {watchlist.length === 0 ? (
                <p className="text-gray-500">No stocks in your watchlist</p>
              ) : (
                <div className="space-y-4">
                  {watchlist.map((item, index) => {
                    const priceChange = item.currentPrice - item.previousPrice;
                    const priceChangePercent = ((priceChange / item.previousPrice) * 100).toFixed(2);
                    const alert = priceAlerts.find((a) => a.symbol === item.symbol);

                    return (
                      <div key={`${item.symbol}-${index}`} className={`p-4 rounded-lg border ${priceChange >= 0 ? (theme === "dark" ? "border-green-600 bg-green-900 bg-opacity-20" : "border-green-300 bg-green-50") : theme === "dark" ? "border-red-600 bg-red-900 bg-opacity-20" : "border-red-300 bg-red-50"}`}>
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="text-lg font-bold">
                              {item.symbol} {priceChange >= 0 ? <TrendingUp className="inline text-green-600 ml-2" size={20} /> : <TrendingDown className="inline text-red-600 ml-2" size={20} />}
                            </h3>
                            <p className="text-sm text-gray-500">Added {item.addedDate}</p>
                          </div>
                          <button onClick={() => handleRemoveFromWatchlist(item.symbol)} title={`Remove ${item.symbol} from watchlist`} className="text-red-600 hover:text-red-800 dark:hover:text-red-400 transition-colors">
                            <Trash2 size={20} />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-3">
                          <div>
                            <p className="text-sm text-gray-500">Current Price</p>
                            <p className="text-xl font-bold">${item.currentPrice.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Change</p>
                            <p className={`text-xl font-bold ${priceChange >= 0 ? "text-green-600" : "text-red-600"}`}>
                              {priceChange >= 0 ? "+" : ""}{priceChange.toFixed(2)} ({priceChangePercent}%)
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-3">
                          <button
                            onClick={() => {
                              const upperTarget = prompt("Enter upper target price (or leave empty):");
                              const lowerTarget = prompt("Enter lower target price (or leave empty):");
                              handleSetPriceAlert(item.symbol, upperTarget ? parseFloat(upperTarget) : undefined, lowerTarget ? parseFloat(lowerTarget) : undefined);
                            }}
                            className={`px-3 py-1 rounded text-sm font-semibold transition-colors ${alert ? (theme === "dark" ? "bg-green-700 text-white" : "bg-green-200 text-green-800") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                          >
                            {alert ? `Alert Set: ${alert.upperTarget ? `↑$${alert.upperTarget}` : ""} ${alert.lowerTarget ? `↓$${alert.lowerTarget}` : ""}` : "Set Alert"}
                          </button>
                          {alert && (
                            <button onClick={() => handleRemovePriceAlert(item.symbol)} className="text-red-600 hover:text-red-800">
                              <Trash2 size={16} />
                            </button>
                          )}

                          <button
                            onClick={() => setExpandedWatchlistNotes(expandedWatchlistNotes === item.symbol ? null : item.symbol)}
                            className={`px-3 py-1 rounded text-sm font-semibold transition-colors flex items-center gap-1 ${item.notes ? (theme === "dark" ? "bg-blue-700 text-white" : "bg-blue-200 text-blue-800") : theme === "dark" ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                          >
                            <MessageSquare size={14} />
                            {item.notes ? "Edit Notes" : "Add Notes"}
                          </button>
                        </div>

                        {expandedWatchlistNotes === item.symbol && (
                          <div className="mb-3">
                            <textarea
                              value={item.notes || ""}
                              onChange={(e) => handleAddNote(item.symbol, e.target.value, true)}
                              placeholder="Add personal notes about this stock..."
                              className={`w-full p-2 rounded border ${theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300"}`}
                              rows={3}
                            />
                            <button
                              onClick={() => setExpandedWatchlistNotes(null)}
                              className="mt-2 px-3 py-1 bg-blue-600 text-white rounded text-sm font-semibold hover:bg-blue-700"
                            >
                              Done
                            </button>
                          </div>
                        )}

                        {item.notes && expandedWatchlistNotes !== item.symbol && (
                          <div className={`p-2 rounded text-sm ${theme === "dark" ? "bg-gray-700" : "bg-gray-100"}`}>{item.notes}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* Analytics Tab */}
        {activeTab === "analytics" && (
          <div>
            {stocks.length === 0 ? (
              <div className={`rounded-lg p-8 text-center ${theme === "dark" ? "bg-gray-800" : "bg-white"}`}>
                <Activity size={48} className="mx-auto mb-4 text-gray-400" />
                <h2 className="text-2xl font-bold mb-2">No Portfolio Data</h2>
                <p className="text-gray-500">Add stocks to your portfolio to view analytics and performance metrics.</p>
              </div>
            ) : portfolioMetrics ? (
              <AnalyticsDashboard metrics={portfolioMetrics} performanceData={performanceData} stocks={stocks} />
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">Loading analytics...</p>
              </div>
            )}
          </div>
        )}

        {/* Benchmark Tab */}
        {activeTab === "benchmark" && (
          <div>
            {stocks.length === 0 ? (
              <div className={`rounded-lg p-8 text-center ${theme === "dark" ? "bg-gray-800" : "bg-white"}`}>
                <Target size={48} className="mx-auto mb-4 text-gray-400" />
                <h2 className="text-2xl font-bold mb-2">No Portfolio Data</h2>
                <p className="text-gray-500">Add stocks to your portfolio to compare against the S&P 500 benchmark.</p>
              </div>
            ) : benchmarkMetrics ? (
              <>
                <BenchmarkSelector selectedBenchmark={selectedBenchmark} onBenchmarkChange={setSelectedBenchmark} />
                <DateRangeSelector selectedRange={selectedDateRange} onRangeChange={setSelectedDateRange} />
                <BenchmarkComparisonComponent benchmarkData={benchmarkData} benchmarkMetrics={benchmarkMetrics} selectedBenchmark={selectedBenchmark} />
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">Loading benchmark data...</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmModal?.isOpen ?? false}
        title={confirmModal?.type === "remove" ? "Remove Stock from Portfolio" : "Remove Stock from Watchlist"}
        message={`Are you sure you want to remove ${confirmModal?.symbol} from your ${confirmModal?.type === "remove" ? "portfolio" : "watchlist"}? This action cannot be undone.`}
        confirmText="Remove"
        cancelText="Cancel"
        isDangerous={true}
        onConfirm={handleConfirmModalAction}
        onCancel={() => setConfirmModal(null)}
      />
    </div>
  );
}