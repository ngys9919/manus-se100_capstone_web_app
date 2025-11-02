# SE100 Capstone - Financial Overview TODO

- [x] Design and implement header with title and emoji decorations
- [x] Add dark/light mode toggle button in top-right corner
- [x] Create input form with three fields (Stock, Quantity, Bought At)
- [x] Implement Add button functionality
- [x] Create stock list display section
- [x] Display stock information (Symbol, Quantity, Purchase Price, Current Price, Profit/Loss)
- [x] Implement profit/loss calculation
- [x] Color code profit (green) and loss (red)
- [x] Integrate stock price API for real-time current prices
- [x] Implement data persistence (localStorage)
- [x] Style light mode theme (beige background, dark text)
- [x] Style dark mode theme (dark gray background, light text)
- [x] Ensure responsive layout
- [x] Add form validation
- [x] Test all functionality

## Sorting Feature

- [x] Add sorting buttons/dropdown for stock list
- [x] Implement sort by symbol (A-Z)
- [x] Implement sort by quantity (ascending/descending)
- [x] Implement sort by profit/loss (ascending/descending)
- [x] Test sorting functionality

## Search Feature

- [x] Add search input field for filtering stocks by symbol
- [x] Implement real-time search filtering
- [x] Display search results dynamically
- [x] Handle empty search results
- [x] Test search functionality

## CSV Export Feature

- [x] Add export button to the stock list section
- [x] Implement CSV generation from stock data
- [x] Include headers (Symbol, Quantity, Purchase Price, Current Price, Profit/Loss)
- [x] Format numbers correctly in CSV
- [x] Trigger file download with timestamp
- [x] Test CSV export functionality

## Pie Chart Visualization Feature

- [x] Install charting library (Recharts)
- [x] Create pie chart component for asset allocation
- [x] Calculate portfolio value for each stock
- [x] Display pie chart with stock symbols and percentages
- [x] Add legend to the pie chart
- [x] Style chart to match light/dark theme
- [x] Test pie chart functionality

## Chart Type Toggle Feature

- [x] Add toggle buttons to switch between pie and bar chart
- [x] Implement bar chart visualization for asset allocation
- [x] Persist chart preference in localStorage
- [x] Test chart toggle functionality

## Financial News Feed Feature

- [x] Add news feed section to display financial news
- [x] Integrate with financial news API (NewsAPI or similar)
- [x] Filter news by portfolio stock symbols
- [x] Display news articles with title, source, and date
- [x] Add links to full articles
- [x] Style news feed to match light/dark theme
- [x] Test news feed functionality

## Auto-Refresh Feature for News Feed

- [x] Implement 15-minute auto-refresh interval for news feed
- [x] Add visual indicator showing last refresh time
- [x] Add manual refresh button for immediate updates
- [x] Preserve user preferences during refresh
- [x] Test auto-refresh functionality

## Browser Notification Feature

- [x] Request browser notification permission from user
- [x] Identify major news events (earnings, upgrades, partnerships)
- [x] Send browser notifications for major news
- [x] Display notification title, body, and icon
- [x] Allow users to enable/disable notifications
- [x] Test notification functionality

## Price Alert Feature

- [x] Add price alert input fields to each stock in the list
- [x] Allow users to set upper and lower price targets
- [x] Store price alerts in localStorage
- [x] Check current prices against alerts
- [x] Send notifications when price alerts are triggered
- [x] Display alert status for each stock
- [x] Allow users to edit or remove price alerts
- [x] Test price alert functionality

## Watchlist Feature

- [x] Add watchlist tab/section separate from portfolio
- [x] Allow users to add stocks to watchlist by symbol
- [x] Display watchlist with current prices and price changes
- [x] Show price change percentage and direction (up/down)
- [x] Allow users to remove stocks from watchlist
- [x] Set price alerts for watchlist stocks
- [x] Store watchlist in localStorage
- [x] Display watchlist news feed
- [x] Test watchlist functionality

## Personal Notes Feature

- [x] Add notes input field to each stock in portfolio
- [x] Add notes input field to each stock in watchlist
- [x] Display notes below stock information
- [x] Allow editing notes
- [x] Allow deleting notes
- [x] Store notes in localStorage
- [x] Support multi-line notes with text wrapping
- [x] Test notes functionality

## News Feed Categorization Feature

- [x] Add filter buttons for news categorization (All, Stock-Specific, Sector, Market-Wide)
- [x] Implement logic to categorize news articles
- [x] Display category badges on news articles
- [x] Filter news feed by selected category
- [x] Persist category preference in localStorage
- [x] Test news categorization functionality

## Sentiment Analysis Feature

- [x] Implement sentiment analysis for news articles (positive, negative, neutral)
- [x] Add sentiment badges/indicators to news articles
- [x] Color code articles by sentiment (green for positive, red for negative, gray for neutral)
- [x] Display sentiment icons alongside article titles
- [x] Test sentiment analysis functionality

## Remove Auto-Refresh Feature

- [x] Remove 15-minute auto-refresh interval from news feed
- [x] Keep manual refresh button functional
- [x] Test that news feed still loads on page load
- [x] Verify manual refresh button works correctly
