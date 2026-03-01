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
  sparklineData?: number[];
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

export interface GitHubRepo {
  id: string;
  nameWithOwner: string;
  name: string;
  owner: {
    login: string;
    avatarUrl: string;
  };
  description: string;
  url: string;
  stargazerCount: number;
  primaryLanguage?: {
    name: string;
    color: string;
  };
  createdAt: string;
  pushedAt: string;
}

export interface SearchResult {
  nodes: GitHubRepo[];
  repositoryCount: number;
}
