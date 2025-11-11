// Cache for API responses to avoid rate limiting
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

interface StockPrice {
  symbol: string;
  price: number;
  timestamp: string;
}

interface DailyData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface IndexData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

// Fetch current stock price using backend REST API
export async function getStockPrice(symbol: string): Promise<StockPrice | null> {
  try {
    const cacheKey = `price_${symbol}`;
    const cached = cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }

    // Call backend REST API endpoint
    const response = await fetch(`/api/stock/price/${symbol}`);
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const result = await response.json();
    
    if (result && result.price) {
      cache.set(cacheKey, { data: result, timestamp: Date.now() });
      return result;
    }
    
    return null;
  } catch (error) {
    console.error(`Error fetching stock price for ${symbol}:`, error);
    return null;
  }
}

// Fetch daily data for a stock
export async function getDailyData(
  symbol: string,
  days: number = 30
): Promise<DailyData[]> {
  try {
    const cacheKey = `daily_${symbol}_${days}`;
    const cached = cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }

    // For now, return empty array - would need additional backend endpoint
    // to fetch historical daily data
    return [];
  } catch (error) {
    console.error(`Error fetching daily data for ${symbol}:`, error);
    return [];
  }
}

// Get index data (S&P 500, Nasdaq-100, Dow Jones)
export async function getIndexData(indexSymbol: string): Promise<IndexData | null> {
  try {
    const cacheKey = `index_${indexSymbol}`;
    const cached = cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }

    // Call backend REST API endpoint
    const response = await fetch(`/api/stock/price/${indexSymbol}`);
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const result = await response.json();
    
    if (result && result.price) {
      const indexData: IndexData = {
        symbol: indexSymbol,
        name: getIndexName(indexSymbol),
        price: result.price,
        change: 0,
        changePercent: 0,
      };
      
      cache.set(cacheKey, { data: indexData, timestamp: Date.now() });
      return indexData;
    }
    
    return null;
  } catch (error) {
    console.error(`Error fetching index data for ${indexSymbol}:`, error);
    return null;
  }
}

// Get historical data for performance comparison
export async function getHistoricalData(
  symbol: string,
  days: number = 30
): Promise<{ date: string; price: number }[]> {
  try {
    const dailyData = await getDailyData(symbol, days);
    return dailyData.map((d) => ({
      date: d.date,
      price: d.close,
    }));
  } catch (error) {
    console.error(`Error fetching historical data for ${symbol}:`, error);
    return [];
  }
}

// Helper function to get index names
function getIndexName(symbol: string): string {
  const indexNames: Record<string, string> = {
    '^GSPC': 'S&P 500',
    '^IXIC': 'Nasdaq-100',
    '^DJI': 'Dow Jones',
  };
  return indexNames[symbol] || symbol;
}

// Clear cache
export function clearCache(): void {
  cache.clear();
}

// Get cache stats for debugging
export function getCacheStats(): { size: number; entries: string[] } {
  return {
    size: cache.size,
    entries: Array.from(cache.keys()),
  };
}
