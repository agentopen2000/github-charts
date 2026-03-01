# GitHub Charts - Data Architecture

## API Strategy

### GitHub API Choice: **GraphQL** (Primary) + REST (Fallback)

**Why GraphQL:**
- Single request for nested data (repo + commits + contributors)
- Precise field selection (reduce payload size)
- Better rate limit efficiency
- Batch queries supported

**GraphQL Endpoint:**
```
https://api.github.com/graphql
```

### Authentication & Rate Limits

**Rate Limits:**
- Authenticated: 5,000 points/hour (GraphQL cost-based)
- Public: 60 requests/hour (insufficient)
- Solution: Require GitHub token (PAT or OAuth)

**Cost Management:**
- Typical repo query: ~1 point
- Batch 100 repos: ~100 points
- Contributors query: ~1 point per repo
- Target: ~200 points per full refresh
- Max refreshes/hour: 25 (every ~2.4 minutes)

**Authentication Implementation:**
```javascript
import { Octokit } from '@octokit/graphql';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN
});
```

## Data Collection

### Primary Query: Top 100 Repos

**GraphQL Query:**
```graphql
query GetTopRepos($cursor: String) {
  search(
    query: "stars:>10000 sort:stars-desc"
    type: REPOSITORY
    first: 100
    after: $cursor
  ) {
    nodes {
      ... on Repository {
        id
        nameWithOwner
        name
        owner { login avatarUrl }
        description
        url
        stargazerCount
        primaryLanguage { name color }
        createdAt
        pushedAt
        
        # Historical star data (via commits proxy)
        defaultBranchRef {
          target {
            ... on Commit {
              history(first: 1) {
                totalCount
              }
            }
          }
        }
        
        # Contributor data
        mentionableUsers(first: 10) {
          totalCount
          nodes {
            login
            avatarUrl
            url
          }
        }
      }
    }
    pageInfo {
      endCursor
      hasNextPage
    }
    repositoryCount
  }
  
  rateLimit {
    cost
    remaining
    resetAt
  }
}
```

### Historical Data Collection

**Challenge:** GitHub API doesn't directly provide historical star counts.

**Solutions:**

1. **GitHub Archive (GH Archive):**
   - Query BigQuery public dataset
   - Daily snapshots of GitHub events
   - Cost: Free tier (1TB/month)
   
```sql
SELECT
  repo.name,
  COUNT(DISTINCT actor.id) as stars
FROM `githubarchive.day.20260228`
WHERE type = 'WatchEvent'
GROUP BY repo.name
```

2. **Self-maintained Historical DB:**
   - Store snapshots every hour
   - Calculate 7D/30D deltas
   - More reliable for our use case

### Commit & Contributor Queries

**Per-repo commit activity (7-day window):**
```graphql
query GetRepoActivity($owner: String!, $name: String!, $since: GitTimestamp!) {
  repository(owner: $owner, name: $name) {
    defaultBranchRef {
      target {
        ... on Commit {
          history(since: $since, first: 100) {
            totalCount
            nodes {
              author {
                user {
                  login
                  avatarUrl
                }
              }
              committedDate
            }
          }
        }
      }
    }
  }
}
```

## Caching Strategy

### Multi-layer Cache

**Layer 1: In-Memory Cache (Redis)**
- **TTL:** 5 minutes for leaderboard data
- **Keys:**
  - `leaderboard:top100` → Full leaderboard JSON
  - `repo:{owner}/{name}` → Individual repo data
  - `contributors:7d` → Top contributors
  - `ecosystem:stats` → Aggregate statistics

**Layer 2: Database (PostgreSQL or SQLite)**
- **Purpose:** Historical snapshots + persistent storage
- **Retention:** 90 days of hourly snapshots

**Layer 3: CDN (Cloudflare/Vercel)**
- **Purpose:** Static API responses for public endpoints
- **TTL:** 2 minutes
- **Stale-while-revalidate:** 10 minutes

### Cache Invalidation

**Triggers:**
- Time-based: Every 5 minutes (background job)
- Event-based: Manual refresh button (rate-limited per user)
- Partial invalidation: Individual repos on webhook events

## Update Frequency

### Background Jobs

**Primary Sync (Every 5 minutes):**
1. Fetch top 100 repos by stars
2. Calculate deltas from historical DB
3. Update cache
4. Broadcast updates to connected clients (WebSocket)

**Historical Snapshot (Every hour):**
1. Store current state to database
2. Prune data older than 90 days

**Contributor Sync (Every 15 minutes):**
1. Fetch commit activity for top 100 repos
2. Aggregate contributor stats
3. Update cache

### Real-time Updates (Optional)

**GitHub Webhooks:**
- Subscribe to `star`, `push`, `fork` events for top repos
- Update cache immediately
- Broadcast to connected clients

**WebSocket Implementation:**
```javascript
// Server broadcasts updates
io.emit('leaderboard:update', {
  timestamp: Date.now(),
  changes: [{ repo: 'owner/name', rank: 1, stars: 123456 }]
});

// Client subscribes
socket.on('leaderboard:update', (data) => {
  queryClient.setQueryData(['leaderboard'], data);
});
```

## Database Schema

### PostgreSQL Schema

```sql
-- Repositories table
CREATE TABLE repositories (
  id BIGSERIAL PRIMARY KEY,
  github_id BIGINT UNIQUE NOT NULL,
  owner VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  full_name VARCHAR(511) NOT NULL UNIQUE,
  description TEXT,
  url VARCHAR(511),
  primary_language VARCHAR(100),
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  INDEX idx_full_name (full_name),
  INDEX idx_language (primary_language)
);

-- Historical snapshots
CREATE TABLE repo_snapshots (
  id BIGSERIAL PRIMARY KEY,
  repo_id BIGINT REFERENCES repositories(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  stars INTEGER NOT NULL,
  forks INTEGER,
  watchers INTEGER,
  contributors_count INTEGER,
  commits_count INTEGER,
  INDEX idx_repo_timestamp (repo_id, timestamp DESC),
  INDEX idx_timestamp (timestamp DESC)
);

-- Contributors
CREATE TABLE contributors (
  id BIGSERIAL PRIMARY KEY,
  github_id BIGINT UNIQUE NOT NULL,
  login VARCHAR(255) NOT NULL UNIQUE,
  avatar_url VARCHAR(511),
  profile_url VARCHAR(511),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contributor activity (7-day rolling window)
CREATE TABLE contributor_activity (
  id BIGSERIAL PRIMARY KEY,
  contributor_id BIGINT REFERENCES contributors(id) ON DELETE CASCADE,
  repo_id BIGINT REFERENCES repositories(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ NOT NULL,
  commits INTEGER DEFAULT 0,
  INDEX idx_contributor_timestamp (contributor_id, timestamp DESC),
  INDEX idx_repo_timestamp (repo_id, timestamp DESC)
);

-- Materialized view for leaderboard (updated every 5 min)
CREATE MATERIALIZED VIEW leaderboard_current AS
SELECT 
  r.id,
  r.full_name,
  r.primary_language,
  s_current.stars AS current_stars,
  s_7d.stars AS stars_7d_ago,
  s_30d.stars AS stars_30d_ago,
  (s_current.stars - s_7d.stars) AS stars_7d_delta,
  (s_current.stars - s_30d.stars) AS stars_30d_delta,
  ROUND(((s_current.stars - s_7d.stars)::numeric / NULLIF(s_7d.stars, 0)) * 100, 1) AS stars_7d_percent,
  ROUND(((s_current.stars - s_30d.stars)::numeric / NULLIF(s_30d.stars, 0)) * 100, 1) AS stars_30d_percent,
  s_current.contributors_count AS current_contributors,
  s_7d.contributors_count AS contributors_7d_ago,
  s_current.commits_count AS current_commits,
  s_7d.commits_count AS commits_7d_ago
FROM repositories r
LEFT JOIN LATERAL (
  SELECT * FROM repo_snapshots 
  WHERE repo_id = r.id 
  ORDER BY timestamp DESC LIMIT 1
) s_current ON true
LEFT JOIN LATERAL (
  SELECT * FROM repo_snapshots 
  WHERE repo_id = r.id 
    AND timestamp <= NOW() - INTERVAL '7 days'
  ORDER BY timestamp DESC LIMIT 1
) s_7d ON true
LEFT JOIN LATERAL (
  SELECT * FROM repo_snapshots 
  WHERE repo_id = r.id 
    AND timestamp <= NOW() - INTERVAL '30 days'
  ORDER BY timestamp DESC LIMIT 1
) s_30d ON true
ORDER BY s_current.stars DESC
LIMIT 100;

CREATE UNIQUE INDEX ON leaderboard_current (id);
```

## API Endpoints (Internal)

### Backend REST API (for frontend)

```typescript
// GET /api/leaderboard
{
  data: Repository[],
  metadata: {
    totalStars: number,
    growth7d: { absolute: number, percent: number },
    lastUpdated: string,
    nextUpdate: string
  }
}

// GET /api/leaderboard/:owner/:name
{
  repo: Repository,
  history: { timestamp: string, stars: number }[],
  contributors: Contributor[]
}

// GET /api/contributors?period=7d
{
  data: Contributor[],
  metadata: {
    totalActive: number,
    totalCommits: number
  }
}

// GET /api/languages
{
  languages: { name: string, count: number, color: string }[]
}
```

## TypeScript Data Models

```typescript
export interface Repository {
  id: string;
  fullName: string;
  owner: string;
  name: string;
  description: string;
  url: string;
  language?: {
    name: string;
    color: string;
  };
  stars: number;
  metrics: {
    stars7d: { absolute: number; percent: number };
    stars30d: { absolute: number; percent: number };
    contributors7d: { absolute: number; percent: number };
    commits7d: { absolute: number; percent: number };
  };
  trend: 'Rising' | 'Stable' | 'Cooling';
  rank: number;
  createdAt: string;
  lastPush: string;
}

export interface Contributor {
  id: string;
  login: string;
  avatarUrl: string;
  profileUrl: string;
  commits7d: number;
  lastActive: string;
}

export interface EcosystemStats {
  totalStars: number;
  totalRepos: number;
  growth7d: {
    stars: { absolute: number; percent: number };
  };
  lastUpdated: string;
}
```

## Error Handling & Resilience

**Rate Limit Exceeded:**
- Fallback to cached data (with stale indicator)
- Queue requests for next window
- Display countdown to next refresh

**API Failure:**
- Exponential backoff (2^n seconds)
- Circuit breaker pattern (stop after 3 failures)
- Graceful degradation (show last known good state)

**Database Failure:**
- Redis as primary cache survives brief DB outages
- Read-only mode for frontend
- Alert on-call engineer

## Monitoring

**Key Metrics:**
- API rate limit usage (target: < 80%)
- Cache hit rate (target: > 95%)
- Database query time (target: < 100ms p95)
- Background job duration (target: < 30s)
- WebSocket connected clients

**Alerts:**
- Rate limit > 90%
- Cache miss rate > 20%
- Background job failure
- Database connection pool exhausted
