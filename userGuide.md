# Your Financial Overview - User Guide

## Purpose
Track your stock portfolio by adding stocks with purchase details and viewing real-time profit or loss calculations. Monitor stocks you are interested in with a separate watchlist feature.

## Access
Public - No login required

---

## Powered by Manus

This application is built with cutting-edge web technologies and deployed on auto-scaling infrastructure with global CDN for optimal performance.

**Technology Stack:**
- **Frontend:** React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui component library
- **State Management:** React Hooks with localStorage persistence
- **Deployment:** Auto-scaling infrastructure with global CDN

The application features a modern, responsive design with dark/light theme support and real-time stock tracking capabilities.

---

## Using Your Website

The financial overview tracker helps you monitor your stock portfolio performance and track stocks of interest.

**Adding Stocks to Your Portfolio:**
Enter the stock symbol in the "Stock" field (for example, AAPL or GOOGL). Fill in the "Quantity" field with the number of shares you own. Enter the "Bought At" field with your purchase price per share. Click the "Add" button to add the stock to your portfolio. The form clears automatically after adding each stock.

**Viewing Your Portfolio:**
Your stocks appear in the "Stock List" section below the form. Each entry shows the symbol, quantity, purchase price, and current price. The profit or loss displays in green for gains and red for losses. The calculation updates automatically based on real-time prices.

**Sorting Your Stocks:**
When you have stocks in your portfolio, three sort buttons appear above the list. Click "Symbol" to sort alphabetically by stock ticker. Click "Quantity" to sort by the number of shares you own. Click "Profit/Loss" to sort by your gains or losses. Click any button again to reverse the sort order.

**Searching for Stocks:**
A search field appears below the sort buttons when you have stocks in your portfolio. Type a stock symbol or partial symbol to instantly filter your list. Click the X button in the search field to clear your search and view all stocks again.

**Viewing Asset Allocation:**
Once you add stocks to your portfolio, an Asset Allocation section appears showing how your portfolio is distributed across different stocks. Toggle between Pie Chart and Bar Chart views using the buttons in the section. The Pie Chart shows each stock's percentage of your total portfolio value. The Bar Chart displays the absolute dollar value of each holding. Hover over any chart element to see exact values. Your chart preference is saved automatically.

**Viewing Financial News:**
When you have stocks in your portfolio, a Financial News section appears showing recent news related to your holdings. Each news article displays the relevant stock symbol, publication date, headline, and a brief description. Click the external link icon on the right side of any article to read the full story. The news feed refreshes automatically every 15 minutes to keep you updated with the latest financial news. You can also click the "Refresh" button to manually update the news immediately. Use the category filter buttons to view "All News", "Stock-Specific" news about your holdings, "Sector" news about industry trends, or "Market-Wide" news about overall market conditions. Your category preference is saved automatically. Each article includes a sentiment badge (Positive, Negative, or Neutral) that analyzes the article's tone, with color-coded backgrounds helping you quickly identify market sentiment.

**Setting Price Alerts:**
Click the "Set Alert" button below each stock to configure price targets. Enter an upper target price to be notified when the stock reaches that level, or a lower target price to be alerted on price drops. You can set one or both targets. Click "Set Price Alert" to save your alert. The alert displays in green text showing your configured targets. To modify an alert, click "Set Alert" again. To remove an alert, click the trash icon. Your price alerts persist across browser sessions and trigger notifications when the stock price reaches your targets.

**Using Your Watchlist:**
Click the "Watchlist" tab at the top to track stocks you are interested in but do not yet own. Enter a stock symbol in the "Stock Symbol" field and click "Add to Watchlist" to track it. Your watchlist displays each stock with its current price and shows the percentage change. Click the trash icon to remove a stock from your watchlist. You can set price alerts on watchlist stocks by clicking "Set Alert" and entering target prices. Your watchlist persists across browser sessions.

**Adding Personal Notes:**
Click the "Add Notes" button below any stock in your portfolio or watchlist to add personal annotations. Type your notes in the text area that appears (for example, investment thesis, entry/exit strategies, or company research notes). Click "Done" to save your notes. To edit existing notes, click "Edit Notes" and make your changes. Your notes persist across browser sessions and help you remember your investment reasoning.

**Browser Notifications:**
Click the bell icon in the top-right corner to enable browser notifications. Once enabled, you will receive notifications whenever major news events occur for stocks in your portfolio or watchlist, when price alerts are triggered, or when you add notes to stocks. Major news includes earnings announcements, analyst upgrades, partnerships, and other significant events. Your notification preference is saved automatically.

**Exporting Your Portfolio:**
Click the "Export CSV" button next to the sort buttons to download your entire portfolio as a CSV file. The file includes all stock data with columns for symbol, quantity, purchase price, current price, and profit/loss. The file is automatically named with today's date and can be opened in Excel or any spreadsheet application.

**Switching Themes:**
Click the moon or sun icon in the top-right corner to toggle between light and dark modes. Your preference persists across browser sessions through local storage.

---

## Managing Your Website

Access the Management UI from the chat interface to configure your website settings.

**Preview Panel:** View the live development server and test functionality in real-time.

**Code Panel:** Browse all source files and download the complete project codebase.

**Dashboard Panel:** Monitor website status and view analytics after publishing.

**Settings Panel:**
- **General:** Customize the website title and logo
- **Domains:** Modify the auto-generated domain or bind custom domains

---

## Next Steps

Talk to Manus AI anytime to request changes or add features. You can enhance the portfolio tracker with real stock API integration, add data export capabilities, or implement advanced analytics and charting features.
