# SE100 Capstone - Financial Overview

A modern, full-stack web application for managing personal investment portfolios with real-time stock prices, comprehensive analytics, and financial news integration.

## 🎯 Project Overview

**SE100 Capstone - Financial Overview** is a React-based portfolio management application that helps investors track their stock holdings, monitor real-time prices, analyze asset allocation, and stay informed with financial news. Built with modern web technologies, it provides a seamless experience for both casual and experienced investors.

## ✨ Key Features

### Portfolio Management
- **Add/Remove Stocks**: Easily add stocks to your portfolio with purchase price and quantity
- **Duplicate Prevention**: Automatically merges quantities when adding existing stocks with weighted average purchase price calculation
- **Real-Time Prices**: Fetches live stock prices from Alpha Vantage API
- **Profit/Loss Tracking**: Automatically calculates gains/losses with percentage returns
- **Data Persistence**: All portfolio data saved to browser localStorage

### Portfolio Analytics
- **Asset Allocation Charts**: Visualize portfolio composition with interactive pie and bar charts
- **Portfolio Sorting**: Sort stocks by Symbol, Quantity, Purchase Price, Current Price, or Profit/Loss
- **Search Functionality**: Filter stocks by symbol in real-time
- **CSV Export**: Export portfolio data to CSV format with timestamp

### Financial News & Alerts
- **News Feed**: Integrated financial news with sentiment analysis (positive/negative/neutral)
- **Stock-Specific News**: Filter news by portfolio stocks, sectors, or market-wide events
- **Price Alerts**: Set upper and lower price targets for automatic notifications
- **Auto-Refresh**: News feed updates every 15 minutes automatically
- **Browser Notifications**: Receive alerts for major news events and price targets

### Watchlist
- **Track Stocks**: Add stocks to watchlist without owning them
- **Price Tracking**: Monitor price changes and percentage movements
- **Watchlist News**: View news specific to watchlist stocks
- **Price Alerts**: Set alerts for watchlist stocks

### User Experience
- **Dark/Light Theme**: Toggle between dark and light modes
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Confirmation Dialogs**: Prevent accidental deletions with confirmation modals
- **Toast Notifications**: User feedback for all actions
- **Benchmark Comparison**: Compare portfolio performance against market indices

## 🛠 Technology Stack

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS 4** - Utility-first CSS framework
- **Recharts** - Data visualization library
- **Vite** - Fast build tool and dev server
- **Wouter** - Lightweight routing library
- **Sonner** - Toast notification library

### Backend
- **Express 4** - Node.js web framework
- **tRPC 11** - Type-safe API framework
- **Node.js** - JavaScript runtime

### Database
- **MySQL/TiDB** - Relational database
- **Drizzle ORM** - Type-safe database queries
- **Drizzle Kit** - Database migrations

### External APIs
- **Alpha Vantage** - Real-time stock prices
- **NewsAPI** - Financial news data
- **Manus OAuth** - User authentication

## 📦 Installation & Setup

### Prerequisites
- Node.js 22.13.0 or higher
- pnpm (recommended) or npm
- Git

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/ngys9919/manus-se100_capstone_web_app.git
   cd manus-se100_capstone_web_app
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the project root:
   ```env
   # Database
   DATABASE_URL=mysql://user:password@localhost:3306/se100_capstone
   
   # API Keys
   VITE_ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key
   
   # Authentication
   JWT_SECRET=your_jwt_secret_key
   VITE_APP_ID=your_app_id
   OAUTH_SERVER_URL=https://api.manus.im
   VITE_OAUTH_PORTAL_URL=https://manus.im/oauth
   
   # App Configuration
   VITE_APP_TITLE=SE100 Capstone - Financial Overview
   VITE_APP_LOGO=https://your-logo-url.png
   ```

4. **Set up database**
   ```bash
   pnpm db:push
   ```

5. **Start development server**
   ```bash
   pnpm dev
   ```

   The application will be available at `http://localhost:3000`

### Build for Production

```bash
pnpm build
```

This creates optimized production builds in the `dist` directory.

### Run Tests

```bash
pnpm test
```

## 📁 Project Structure

```
se100-capstone/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable UI components
│   │   ├── lib/           # Utility functions and API services
│   │   ├── contexts/      # React contexts
│   │   ├── hooks/         # Custom React hooks
│   │   └── App.tsx        # Main app component
│   ├── public/            # Static assets
│   └── index.html         # HTML entry point
├── server/                # Express backend
│   ├── routers.ts         # tRPC routes
│   ├── db.ts              # Database queries
│   └── _core/             # Core server utilities
├── drizzle/               # Database schema and migrations
├── shared/                # Shared types and constants
├── package.json           # Dependencies
├── tsconfig.json          # TypeScript configuration
└── vite.config.ts         # Vite configuration
```

## 🚀 Features in Detail

### Real-Time Stock Prices
The application integrates with Alpha Vantage API to fetch real-time stock prices. A backend proxy at `/api/stock/price/:symbol` handles CORS issues and caches prices efficiently.

### Portfolio Sorting
Sort your portfolio by any column:
- **Symbol**: Alphabetically (A-Z or Z-A)
- **Quantity**: By number of shares
- **Bought At**: By purchase price
- **Current Price**: By current market price
- **Profit/Loss**: By absolute or percentage gains/losses

### Duplicate Stock Prevention
When adding a stock that already exists in your portfolio, the system automatically:
1. Merges the quantities
2. Calculates weighted average purchase price
3. Updates all metrics accordingly
4. Shows a toast notification

### Confirmation Modals
All destructive actions (removing stocks) require confirmation through a beautiful modal dialog with clear messaging and Cancel/Remove buttons.

## 📊 Data Persistence

- **Portfolio Data**: Stored in browser localStorage
- **Watchlist Data**: Stored in browser localStorage
- **Price Alerts**: Stored in browser localStorage
- **User Preferences**: Theme, sorting preferences, and notification settings stored locally

## 🔐 Security

- **Authentication**: Manus OAuth integration for secure user authentication
- **API Keys**: Environment variables for sensitive credentials
- **CORS Protection**: Backend proxy for external API calls
- **Input Validation**: Form validation on both client and server

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is part of the SE100 Capstone course. All rights reserved.

## 👨‍💻 Author

- **Created by**: Manus AI
- **GitHub**: [@ngys9919](https://github.com/ngys9919)

## 📧 Support

For issues, questions, or suggestions, please open an issue on GitHub or contact the project maintainer.

## 🙏 Acknowledgments

- Alpha Vantage for real-time stock price data
- NewsAPI for financial news data
- Manus AI platform for development infrastructure
- React and TypeScript communities for excellent tools and documentation

---

**Last Updated**: January 28, 2026

**Current Version**: 1.0.0

**Status**: Active Development ✅
