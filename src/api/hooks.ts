import { useQuery } from '@tanstack/react-query';
import { getLeaderboard, isInDemoMode } from './github';
import type { Repository, EcosystemStats } from '../types/github';

export function useLeaderboard() {
  return useQuery({
    queryKey: ['leaderboard'],
    queryFn: getLeaderboard,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 5 * 60 * 1000, // Auto-refresh every 5 minutes
    retry: 3,
  });
}

export function useDemoMode() {
  return useQuery({
    queryKey: ['demo-mode'],
    queryFn: () => isInDemoMode(),
    staleTime: Infinity,
    // This will be invalidated when leaderboard refetches
  });
}

export function useEcosystemStats(repositories: Repository[] | undefined) {
  return useQuery({
    queryKey: ['ecosystem-stats', repositories?.length],
    queryFn: (): EcosystemStats => {
      if (!repositories || repositories.length === 0) {
        return {
          totalStars: 0,
          totalRepos: 0,
          growth7d: { stars: { absolute: 0, percent: 0 } },
          lastUpdated: new Date().toISOString(),
        };
      }

      const totalStars = repositories.reduce((sum, repo) => sum + repo.stars, 0);
      const total7dGrowth = repositories.reduce(
        (sum, repo) => sum + repo.metrics.stars7d.absolute,
        0
      );
      const growth7dPercent = (total7dGrowth / (totalStars - total7dGrowth)) * 100;

      return {
        totalStars,
        totalRepos: repositories.length,
        growth7d: {
          stars: {
            absolute: total7dGrowth,
            percent: Math.round(growth7dPercent * 10) / 10,
          },
        },
        lastUpdated: new Date().toISOString(),
      };
    },
    enabled: !!repositories,
    staleTime: Infinity, // Computed from repos data
  });
}
