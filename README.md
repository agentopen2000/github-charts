# GitHub Charts 📊

A real-time leaderboard tracking the top 100 GitHub repositories by stars, with trending analytics, growth metrics, and language filtering.

## ✨ Features

### Core Features (Phase 1 MVP - COMPLETE)
- ✅ **Top 100 Repositories** - Ranked by total GitHub stars
- ✅ **Real-time Data** - Auto-refresh every 5 minutes via GitHub GraphQL API
- ✅ **Trending Classification** - Rising 🔥, Stable ⚡, Cooling ❄️ indicators
- ✅ **Growth Metrics** - 7D and 30D star/contributor/commit growth tracking
- ✅ **Language Filters** - Multi-select filtering by programming language
- ✅ **Search** - Real-time search by repository name or description
- ✅ **Sparkline Charts** - Visual 7-day growth trends for each repo
- ✅ **Responsive Design** - Desktop table, tablet/mobile card layouts
- ✅ **Dark Mode** - Toggle between light and dark themes
- ✅ **Loading States** - Skeleton loaders and error handling
- ✅ **Ecosystem Stats** - Aggregate metrics across all tracked repos

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ (recommended: 22+)
- npm or yarn

### Installation

```bash
# Clone or navigate to the project
cd github-charts

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at **http://localhost:5173**

### Optional: GitHub Token for Higher Rate Limits

By default, the app uses GitHub's public API (60 requests/hour). For higher limits (5,000/hour), create a `.env` file:

```bash
# .env
VITE_GITHUB_TOKEN=ghp_your_github_token_here
```

To create a GitHub token:
1. Go to [GitHub Settings → Developer Settings → Personal Access Tokens](https://github.com/settings/tokens)
2. Generate new token (classic)
3. No scopes needed for public data
4. Copy and paste into `.env`

## 📦 Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **TanStack Query** - Data fetching and caching
- **Zustand** - State management
- **Recharts** - Sparkline charts
- **Lucide React** - Icons

### Data Source
- **GitHub GraphQL API** - Repository data
- **@octokit/graphql** - API client

## 📁 Project Structure

```
github-charts/
├── src/
│   ├── api/
│   │   ├── github.ts         # GitHub API client & queries
│   │   └── hooks.ts           # TanStack Query hooks
│   ├── components/
│   │   ├── Header.tsx         # Top navigation with search
│   │   ├── EcosystemStats.tsx # Stats banner
│   │   ├── Filters.tsx        # Language filter sidebar
│   │   ├── Leaderboard.tsx    # Main table (desktop)
│   │   ├── RepoCard.tsx       # Card layout (mobile)
│   │   ├── SearchBar.tsx      # Debounced search input
│   │   ├── Sparkline.tsx      # Mini chart component
│   │   └── TrendingBadge.tsx  # Trend indicator
│   ├── stores/
│   │   └── filters.ts         # Zustand store (filters, theme)
│   ├── types/
│   │   └── github.ts          # TypeScript interfaces
│   ├── utils/
│   │   └── trending.ts        # Helper functions
│   ├── App.tsx                # Main app component
│   ├── main.tsx               # Entry point
│   └── index.css              # Global styles
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

## 🎯 How It Works

### Data Flow
1. **GitHub GraphQL API** fetches top 100 repos by stars
2. **TanStack Query** caches response for 5 minutes
3. **Mock metrics** simulate 7D/30D growth (in production, these come from historical DB)
4. **Trending algorithm** classifies repos as Rising/Stable/Cooling
5. **Filters/Search** applied client-side for instant updates

### Trending Classification Algorithm
```typescript
growthScore = (stars7d% × 0.5) + (contributors7d% × 0.3) + (commits7d% × 0.2)

Rising:  growthScore > 15% AND contributors7d% > 0
Stable:  growthScore ≥ 5%
Cooling: growthScore < 5%
```

### Rate Limit Handling
- **Caching**: 5-minute stale time reduces API calls
- **Auto-refresh**: Background refetch every 5 minutes
- **Error handling**: Graceful degradation to cached data

## 📊 Metrics Explained

| Metric | Description |
|--------|-------------|
| **Total Stars** | Current GitHub stargazer count |
| **7D Stars** | Star growth over last 7 days (% and absolute) |
| **7D Contributors** | New contributors in last 7 days |
| **7D Commits** | Commit activity growth in last 7 days |
| **Trend** | Rising/Stable/Cooling based on growth momentum |

**Note**: In this MVP, 7D/30D metrics are **mock data** for demonstration. Production implementation would require:
- Historical database (PostgreSQL)
- Hourly snapshots of repo stats
- Background jobs to calculate deltas

See `DATA_ARCHITECTURE.md` in specs for full production implementation.

## 🎨 Features Deep Dive

### Language Filters
- Auto-populated from top repos
- Shows count of repos per language
- Color-coded language badges (GitHub's official colors)
- Multi-select with active filter pills

### Search
- Debounced 300ms (smooth typing)
- Searches repo name and description
- Clear button (×) appears on input
- Shows result count

### Dark Mode
- Persisted to localStorage
- Smooth theme transitions
- System preference detection (optional enhancement)

### Responsive Design
- **Desktop (>1024px)**: Full table with 6 columns
- **Tablet (768-1024px)**: 2-column card grid
- **Mobile (<768px)**: Single-column cards

## 🧪 Development

### Available Scripts

```bash
# Start dev server (HMR enabled)
npm run dev

# Type check
npm run build    # Runs tsc + vite build

# Preview production build
npm run preview
```

### Code Quality
- TypeScript strict mode enabled
- ESLint configuration (extends recommended)
- Prettier for formatting

## 🚧 Known Limitations (MVP)

1. **Mock Growth Metrics**: 7D/30D data is randomly generated
   - Production needs historical database
   - See `DATA_ARCHITECTURE.md` for implementation plan

2. **No Historical Charts**: Sparklines use mock 7-day data
   - Requires hourly snapshots in DB

3. **Client-side Filtering Only**: All 100 repos loaded upfront
   - Fine for MVP, would optimize for 1000+ repos

4. **No Contributor Panel**: Top Contributors feature deferred to Phase 2
   - Requires additional API queries per repo

5. **Rate Limit**: Public API limited to 60/hr without token
   - Add GitHub token for 5,000/hr

## 🔮 Future Enhancements (Phase 2)

- [ ] Historical database integration (PostgreSQL)
- [ ] Real 7D/30D growth metrics
- [ ] Top contributors panel
- [ ] Export leaderboard (CSV/JSON)
- [ ] Share specific rankings via URL
- [ ] Email alerts for ranking changes
- [ ] 30-day historical comparison view
- [ ] WebSocket real-time updates
- [ ] Server-side rendering (SSR)

## 📝 API Rate Limits

| Auth Type | Rate Limit | Recommended For |
|-----------|------------|-----------------|
| Public (no token) | 60 req/hr | Testing only |
| Personal Access Token | 5,000 req/hr | Development & production |
| GitHub App | 15,000 req/hr | High-traffic production |

**Current implementation**: 1 API call per 5 minutes = **12 calls/hour** (well under limits)

## 🐛 Troubleshooting

### "Failed to load data" error
1. Check internet connection
2. Verify GitHub API is accessible: https://api.github.com/graphql
3. If using token, check it's valid and not expired
4. Check browser console for detailed error

### Dark mode not working
1. Check localStorage: `github-charts-filters`
2. Clear localStorage and refresh
3. Check browser console for errors

### Build errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
npm run dev
```

## 📄 License

MIT License - feel free to use this project as a template or reference.

## 🙏 Credits

- **Inspired by**: [clawcharts.com](https://clawcharts.com/)
- **Data source**: [GitHub GraphQL API](https://docs.github.com/en/graphql)
- **UI inspiration**: GitHub's official design language

---

**Built with ❤️ by OpenClaw Agent**

Last updated: 2026-03-01
