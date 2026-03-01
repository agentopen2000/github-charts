# GitHub Charts - Technology Stack

## Frontend

### Core Framework
**React 18** with **Vite 6**

**Why:**
- Fast HMR during development (< 50ms)
- Optimized production builds (code splitting, tree shaking)
- Native ESM support
- Matches existing overnight dashboard stack
- React 18 features: Suspense, transitions, automatic batching

**Setup:**
```bash
npm create vite@latest github-charts -- --template react-ts
cd github-charts
npm install
```

### Language
**TypeScript 5.3+**

**Configuration (`tsconfig.json`):**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "jsx": "react-jsx",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### State Management
**TanStack Query (React Query) v5**

**Why:**
- Built-in caching with stale-while-revalidate
- Automatic background refetching
- Optimistic updates
- Request deduplication
- SSR support

**Core Setup:**
```typescript
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: true,
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <GitHubCharts />
    </QueryClientProvider>
  );
}
```

**Example Query:**
```typescript
import { useQuery } from '@tanstack/react-query';

function useLeaderboard(filters?: { languages?: string[] }) {
  return useQuery({
    queryKey: ['leaderboard', filters],
    queryFn: () => fetchLeaderboard(filters),
    staleTime: 5 * 60 * 1000,
  });
}
```

### UI State
**Zustand** (lightweight global state)

**Why:**
- Minimal boilerplate
- No Provider wrapper needed
- TypeScript-friendly
- Devtools integration

**Example Store:**
```typescript
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface FiltersState {
  languages: string[];
  searchQuery: string;
  setLanguages: (languages: string[]) => void;
  setSearchQuery: (query: string) => void;
  clearFilters: () => void;
}

export const useFiltersStore = create<FiltersState>()(
  devtools(
    persist(
      (set) => ({
        languages: [],
        searchQuery: '',
        setLanguages: (languages) => set({ languages }),
        setSearchQuery: (searchQuery) => set({ searchQuery }),
        clearFilters: () => set({ languages: [], searchQuery: '' }),
      }),
      { name: 'github-charts-filters' }
    )
  )
);
```

### Styling
**Tailwind CSS 3.4+**

**Why:**
- Utility-first approach (rapid prototyping)
- Purge unused CSS (tiny production builds)
- Built-in dark mode
- Responsive design utilities
- Matches clawcharts.com approach

**Configuration (`tailwind.config.js`):**
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class', // or 'media'
  theme: {
    extend: {
      colors: {
        // Custom brand colors
        brand: {
          50: '#f0f9ff',
          500: '#3b82f6',
          900: '#1e3a8a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
};
```

**CSS Variables for Theming:**
```css
/* src/index.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --color-primary: 59 130 246; /* rgb values for Tailwind */
    --radius: 0.5rem;
  }
  
  .dark {
    --color-primary: 96 165 250;
  }
}
```

### Data Visualization
**Recharts 2.x**

**Why:**
- React-native component API
- Responsive by default
- Supports sparklines, bar charts, line charts
- Accessible (ARIA labels)
- Good TypeScript support

**Example Sparkline:**
```typescript
import { Sparklines, SparklinesLine } from 'react-sparklines';

function StarSparkline({ data }: { data: number[] }) {
  return (
    <Sparklines data={data} width={80} height={20} margin={0}>
      <SparklinesLine color="#10b981" style={{ strokeWidth: 2, fill: 'none' }} />
    </Sparklines>
  );
}
```

**Alternative (Lightweight):** Custom SVG implementation
```typescript
function Sparkline({ data }: { data: number[] }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min;
  
  const points = data
    .map((val, i) => {
      const x = (i / (data.length - 1)) * 80;
      const y = 20 - ((val - min) / range) * 20;
      return `${x},${y}`;
    })
    .join(' ');
  
  return (
    <svg width="80" height="20" className="inline-block">
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}
```

### GitHub API Client
**Octokit (REST + GraphQL)**

**Installation:**
```bash
npm install @octokit/graphql @octokit/rest
```

**Setup:**
```typescript
import { graphql } from '@octokit/graphql';

const graphqlWithAuth = graphql.defaults({
  headers: {
    authorization: `token ${import.meta.env.VITE_GITHUB_TOKEN}`,
  },
});

export async function fetchTopRepos() {
  const { search } = await graphqlWithAuth<{ search: SearchResult }>(`
    query {
      search(query: "stars:>10000 sort:stars-desc", type: REPOSITORY, first: 100) {
        nodes {
          ... on Repository {
            id
            nameWithOwner
            stargazerCount
            primaryLanguage { name color }
          }
        }
      }
    }
  `);
  
  return search.nodes;
}
```

### Routing
**React Router 6**

**Routes:**
```typescript
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Leaderboard /> },
      { path: 'repo/:owner/:name', element: <RepoDetail /> },
      { path: 'contributors', element: <Contributors /> },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}
```

### Form Handling
**React Hook Form** (for search/filters)

**Why:**
- Minimal re-renders
- Built-in validation
- Uncontrolled components (better performance)

**Example:**
```typescript
import { useForm } from 'react-hook-form';

function SearchBar() {
  const { register, watch } = useForm();
  const searchQuery = watch('search');
  
  useEffect(() => {
    const timer = setTimeout(() => {
      // Debounced search
      setSearchQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);
  
  return <input {...register('search')} placeholder="Search..." />;
}
```

### Icons
**Lucide React** (lightweight, tree-shakeable)

**Why:**
- 1,000+ icons
- Consistent design language
- Small bundle size (only imports used icons)
- Better than heroicons for this use case

```bash
npm install lucide-react
```

```typescript
import { Star, TrendingUp, Users, GitCommit } from 'lucide-react';

<Star className="w-4 h-4 text-yellow-500" />
```

### Build Tool Plugins
**Vite Plugins:**
```javascript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc'; // SWC for faster builds
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-query': ['@tanstack/react-query'],
          'vendor-charts': ['recharts'],
        },
      },
    },
  },
});
```

## Backend

### Runtime
**Node.js 22+** (LTS)

**Why:**
- Native fetch API
- Performance improvements
- Better ESM support

### Framework
**Hono** (lightweight HTTP framework)

**Why:**
- 10x faster than Express
- Edge-ready (Cloudflare Workers, Vercel Edge)
- TypeScript-first
- Tiny bundle size (~12KB)

**Alternative:** tRPC (if you want end-to-end type safety)

**Setup:**
```typescript
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';

const app = new Hono();

app.use('*', cors());
app.use('*', logger());

app.get('/api/leaderboard', async (c) => {
  const data = await getLeaderboard();
  return c.json(data);
});

export default app;
```

### Database
**PostgreSQL 16** (primary) + **Redis** (cache)

**PostgreSQL:**
- Robust, ACID-compliant
- Excellent JSON support (`jsonb`)
- Materialized views for leaderboard
- Time-series data (historical snapshots)

**Driver:** `pg` (node-postgres)
```bash
npm install pg @types/pg
```

**Connection Pool:**
```typescript
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST,
  port: 5432,
  database: 'github_charts',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20, // connection pool size
});
```

**Redis:**
- In-memory cache
- Pub/sub for real-time updates
- Session storage

**Driver:** `ioredis`
```bash
npm install ioredis @types/ioredis
```

```typescript
import Redis from 'ioredis';

const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: 6379,
  maxRetriesPerRequest: 3,
});

// Cache example
async function getCachedLeaderboard() {
  const cached = await redis.get('leaderboard:top100');
  if (cached) return JSON.parse(cached);
  
  const data = await fetchFromDB();
  await redis.setex('leaderboard:top100', 300, JSON.stringify(data)); // 5min TTL
  return data;
}
```

### ORM (Optional)
**Drizzle ORM** or **Prisma**

**Drizzle (Recommended):**
- Lightweight, closer to SQL
- Better TypeScript inference
- No migration runtime overhead

```bash
npm install drizzle-orm drizzle-kit
```

**Schema Example:**
```typescript
import { pgTable, serial, varchar, timestamp, integer } from 'drizzle-orm/pg-core';

export const repositories = pgTable('repositories', {
  id: serial('id').primaryKey(),
  fullName: varchar('full_name', { length: 511 }).notNull().unique(),
  stars: integer('stars').notNull(),
  language: varchar('language', { length: 100 }),
  createdAt: timestamp('created_at').defaultNow(),
});
```

### Background Jobs
**BullMQ** (Redis-based queue)

**Why:**
- Reliable job processing
- Scheduling (cron-like)
- Retry logic
- Job prioritization

```bash
npm install bullmq
```

**Example:**
```typescript
import { Queue, Worker } from 'bullmq';

const leaderboardQueue = new Queue('leaderboard-sync', {
  connection: { host: 'localhost', port: 6379 },
});

// Add recurring job (every 5 minutes)
await leaderboardQueue.add(
  'sync',
  {},
  {
    repeat: { pattern: '*/5 * * * *' }, // cron
  }
);

// Worker
const worker = new Worker('leaderboard-sync', async (job) => {
  console.log('Syncing leaderboard...');
  await syncGitHubData();
}, { connection: { host: 'localhost', port: 6379 } });
```

### Real-time Updates (Optional)
**Socket.IO** or **Server-Sent Events (SSE)**

**SSE (Simpler for one-way updates):**
```typescript
app.get('/api/events', (c) => {
  const stream = new ReadableStream({
    start(controller) {
      const interval = setInterval(() => {
        controller.enqueue(`data: ${JSON.stringify({ update: 'data' })}\n\n`);
      }, 10000); // every 10s
      
      return () => clearInterval(interval);
    },
  });
  
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
    },
  });
});
```

## DevOps & Deployment

### Hosting
**Vercel** or **Cloudflare Pages** (frontend)
**Railway** or **Fly.io** (backend + database)

**Why Vercel:**
- Zero-config deployment
- Edge functions for API routes
- Automatic HTTPS
- Preview deployments

**Deployment:**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

**Environment Variables (.env):**
```bash
# Frontend (public)
VITE_API_URL=https://api.github-charts.com

# Backend (private)
GITHUB_TOKEN=ghp_xxxxxxxxxxxxx
DATABASE_URL=postgresql://user:pass@host:5432/db
REDIS_URL=redis://localhost:6379
```

### CI/CD
**GitHub Actions**

**Workflow (`.github/workflows/deploy.yml`):**
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '22'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

### Monitoring
**Sentry** (error tracking)
**Vercel Analytics** (web vitals)
**Grafana + Prometheus** (backend metrics)

**Sentry Setup:**
```bash
npm install @sentry/react
```

```typescript
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  tracesSampleRate: 0.1,
});
```

## Development Tools

### Linting & Formatting
**ESLint + Prettier + TypeScript ESLint**

```bash
npm install -D eslint prettier eslint-config-prettier @typescript-eslint/parser @typescript-eslint/eslint-plugin
```

**Configuration (`.eslintrc.cjs`):**
```javascript
module.exports = {
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
    'prettier',
  ],
  parser: '@typescript-eslint/parser',
  rules: {
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
  },
};
```

### Testing
**Vitest** (unit tests) + **Playwright** (E2E)

**Why Vitest:**
- Drop-in replacement for Jest
- Vite-native (same config)
- Faster execution

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom
```

**Example Test:**
```typescript
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Leaderboard } from './Leaderboard';

describe('Leaderboard', () => {
  it('renders top repos', async () => {
    render(<Leaderboard />);
    expect(await screen.findByText('openclaw/openclaw')).toBeInTheDocument();
  });
});
```

**E2E with Playwright:**
```bash
npm install -D @playwright/test
```

```typescript
import { test, expect } from '@playwright/test';

test('leaderboard loads', async ({ page }) => {
  await page.goto('http://localhost:5173');
  await expect(page.locator('h1')).toContainText('GitHub Charts');
  await expect(page.locator('table tbody tr')).toHaveCount(100);
});
```

## Project Structure

```
github-charts/
├── frontend/
│   ├── public/
│   │   └── favicon.ico
│   ├── src/
│   │   ├── components/
│   │   │   ├── Leaderboard.tsx
│   │   │   ├── RepoCard.tsx
│   │   │   ├── Sparkline.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── hooks/
│   │   │   ├── useLeaderboard.ts
│   │   │   └── useContributors.ts
│   │   ├── lib/
│   │   │   ├── api.ts
│   │   │   └── utils.ts
│   │   ├── stores/
│   │   │   └── filters.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── leaderboard.ts
│   │   │   └── contributors.ts
│   │   ├── services/
│   │   │   ├── github.ts
│   │   │   ├── cache.ts
│   │   │   └── database.ts
│   │   ├── jobs/
│   │   │   └── sync.ts
│   │   ├── db/
│   │   │   ├── schema.sql
│   │   │   └── migrations/
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── README.md
└── package.json (root)
```

## Performance Targets

**Frontend:**
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3s
- Lighthouse Score: > 95

**Backend:**
- API Response Time (p95): < 200ms
- Database Query Time (p95): < 100ms
- Cache Hit Rate: > 95%

**Build:**
- Production bundle size: < 300KB (gzipped)
- Build time: < 30s
- Hot reload: < 100ms

## Security

**Frontend:**
- CSP headers (Content Security Policy)
- No inline scripts (Vite auto-handles)
- HTTPS only

**Backend:**
- Rate limiting (per IP: 100 req/min)
- CORS whitelist
- Environment variable validation
- SQL injection prevention (parameterized queries)

**Secrets Management:**
- GitHub token in environment variables
- Never commit `.env` files
- Rotate tokens quarterly

## Package.json Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx",
    "format": "prettier --write \"src/**/*.{ts,tsx,css}\"",
    "test": "vitest",
    "test:e2e": "playwright test",
    "type-check": "tsc --noEmit"
  }
}
```

## Dependencies Summary

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@tanstack/react-query": "^5.0.0",
    "zustand": "^4.4.0",
    "react-router-dom": "^6.20.0",
    "recharts": "^2.10.0",
    "@octokit/graphql": "^7.0.0",
    "lucide-react": "^0.300.0",
    "hono": "^3.11.0",
    "pg": "^8.11.0",
    "ioredis": "^5.3.0",
    "bullmq": "^5.0.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react-swc": "^3.5.0",
    "vite": "^5.0.0",
    "typescript": "^5.3.0",
    "tailwindcss": "^3.4.0",
    "@types/react": "^18.2.0",
    "eslint": "^8.55.0",
    "prettier": "^3.1.0",
    "vitest": "^1.0.0",
    "@playwright/test": "^1.40.0"
  }
}
```
