import { graphql } from '@octokit/graphql';
import type { GitHubRepo, SearchResult, Repository } from '../types/github';
import { MOCK_REPOS } from './mockData';

// GitHub token can be optional for public data (60/hr) or provided for higher limits (5000/hr)
const GITHUB_TOKEN = import.meta.env.VITE_GITHUB_TOKEN;

const graphqlClient = GITHUB_TOKEN
  ? graphql.defaults({
      headers: {
        authorization: `token ${GITHUB_TOKEN}`,
      },
    })
  : graphql;

// Track if we're using mock data
let isUsingMockData = false;

export function isInDemoMode(): boolean {
  return isUsingMockData;
}

export async function fetchTopRepos(): Promise<GitHubRepo[]> {
  // If no token provided, use mock data immediately
  if (!GITHUB_TOKEN) {
    console.info('📊 No GitHub token found - using demo mode with mock data');
    isUsingMockData = true;
    return MOCK_REPOS;
  }

  try {
    const response = await graphqlClient<{ search: SearchResult }>(`
      query {
        search(query: "stars:>10000 sort:stars-desc", type: REPOSITORY, first: 100) {
          nodes {
            ... on Repository {
              id
              nameWithOwner
              name
              owner {
                login
                avatarUrl
              }
              description
              url
              stargazerCount
              primaryLanguage {
                name
                color
              }
              createdAt
              pushedAt
            }
          }
          repositoryCount
        }
      }
    `);

    isUsingMockData = false;
    return response.search.nodes;
  } catch (error: any) {
    // Check if it's a rate limit error
    const isRateLimited = 
      error?.message?.includes('rate limit') || 
      error?.message?.includes('403') ||
      error?.status === 403;

    if (isRateLimited) {
      console.warn('⚠️ GitHub API rate limit exceeded - switching to demo mode with mock data');
      isUsingMockData = true;
      return MOCK_REPOS;
    }

    console.error('GitHub API Error:', error);
    // For any other error, also fall back to mock data to keep app functional
    console.info('📊 GitHub API unavailable - using demo mode with mock data');
    isUsingMockData = true;
    return MOCK_REPOS;
  }
}

// Trending classification algorithm from specs
function classifyTrend(
  stars7dPercent: number,
  contributors7dPercent: number,
  commits7dPercent: number
): 'Rising' | 'Stable' | 'Cooling' {
  const growthScore =
    stars7dPercent * 0.5 + contributors7dPercent * 0.3 + commits7dPercent * 0.2;

  if (growthScore > 15 && contributors7dPercent > 0) return 'Rising';
  if (growthScore >= 5) return 'Stable';
  return 'Cooling';
}

// Transform GitHub data to our Repository format with mock metrics
// In production, these would come from historical database
export function transformToRepository(repo: GitHubRepo, index: number): Repository {
  // Mock metrics for MVP (in production these would come from DB)
  const stars7dPercent = Math.random() * 30 - 5; // -5% to 25%
  const stars30dPercent = Math.random() * 50 - 10; // -10% to 40%
  const contributors7dPercent = Math.random() * 20 - 2; // -2% to 18%
  const commits7dPercent = Math.random() * 25 - 3; // -3% to 22%

  const stars7dAbsolute = Math.round((repo.stargazerCount * stars7dPercent) / 100);
  const stars30dAbsolute = Math.round((repo.stargazerCount * stars30dPercent) / 100);

  // Generate sparkline data (7 days of mock growth)
  const sparklineData = Array.from({ length: 7 }, (_, i) => {
    const baseStars = repo.stargazerCount - stars7dAbsolute;
    const growth = (stars7dAbsolute / 7) * (i + 1);
    return Math.round(baseStars + growth + (Math.random() - 0.5) * 1000);
  });

  return {
    id: repo.id,
    fullName: repo.nameWithOwner,
    owner: repo.owner.login,
    name: repo.name,
    description: repo.description || 'No description available',
    url: repo.url,
    language: repo.primaryLanguage,
    stars: repo.stargazerCount,
    metrics: {
      stars7d: {
        absolute: stars7dAbsolute,
        percent: Math.round(stars7dPercent * 10) / 10,
      },
      stars30d: {
        absolute: stars30dAbsolute,
        percent: Math.round(stars30dPercent * 10) / 10,
      },
      contributors7d: {
        absolute: Math.round(Math.random() * 50),
        percent: Math.round(contributors7dPercent * 10) / 10,
      },
      commits7d: {
        absolute: Math.round(Math.random() * 200),
        percent: Math.round(commits7dPercent * 10) / 10,
      },
    },
    trend: classifyTrend(stars7dPercent, contributors7dPercent, commits7dPercent),
    rank: index + 1,
    createdAt: repo.createdAt,
    lastPush: repo.pushedAt,
    sparklineData,
  };
}

export async function getLeaderboard(): Promise<Repository[]> {
  const repos = await fetchTopRepos();
  return repos.map(transformToRepository);
}
