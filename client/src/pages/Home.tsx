import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/contexts/ThemeContext";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

interface Stock {
  symbol: string;
  quantity: number;
  purchasePrice: number;
  currentPrice: number;
}

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [symbol, setSymbol] = useState("");
  const [quantity, setQuantity] = useState("");
  const [boughtAt, setBoughtAt] = useState("");

  // Load stocks from localStorage on mount
  useEffect(() => {
    const savedStocks = localStorage.getItem("stocks");
    if (savedStocks) {
      try {
        setStocks(JSON.parse(savedStocks));
      } catch (e) {
        console.error("Error loading stocks:", e);
      }
    }
  }, []);

  // Fetch current price for a stock symbol (simulated for demo)
  const fetchCurrentPrice = async (stockSymbol: string, purchasePrice: number): Promise<number> => {
    // For demo purposes, generate a random price variation
    // In production, this would call a real stock API
    const variation = 0.8 + Math.random() * 0.4; // Random between 0.8 and 1.2
    return purchasePrice * variation;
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

  const calculateProfitLoss = (stock: Stock) => {
    return (stock.currentPrice - stock.purchasePrice) * stock.quantity;
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Theme Toggle Button */}
      <div className="fixed top-4 right-4 z-10">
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

      <div className="container max-w-5xl py-12 px-4">
        {/* Header */}
        <div className="flex items-center justify-center gap-3 mb-12">
          <span className="text-4xl">😎</span>
          <h1 className="text-3xl font-bold">Your Financial Overview</h1>
          <span className="text-4xl">😎</span>
        </div>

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

        {/* Stock List */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Stock List</h2>
          {stocks.length === 0 ? (
            <p className="text-muted-foreground">No stocks added</p>
          ) : (
            <div className="space-y-6">
              {stocks.map((stock, index) => {
                const profitLoss = calculateProfitLoss(stock);
                const isProfit = profitLoss >= 0;

                return (
                  <div
                    key={index}
                    className="border-t border-border pt-4 first:border-t-0 first:pt-0"
                  >
                    <div className="space-y-1 text-sm">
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
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
