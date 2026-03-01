import type { Repository } from '../types/github';

export function getTrendEmoji(trend: Repository['trend']): string {
  switch (trend) {
    case 'Rising':
      return '🔥';
    case 'Stable':
      return '⚡';
    case 'Cooling':
      return '❄️';
  }
}

export function getTrendColor(trend: Repository['trend']): string {
  switch (trend) {
    case 'Rising':
      return 'text-orange-600 dark:text-orange-400';
    case 'Stable':
      return 'text-yellow-600 dark:text-yellow-400';
    case 'Cooling':
      return 'text-blue-600 dark:text-blue-400';
  }
}

export function getGrowthBadgeColor(percent: number): string {
  if (percent > 0) return 'bg-green-500 text-white';
  if (percent < 0) return 'bg-red-500 text-white';
  return 'bg-gray-500 text-white';
}

export function getGrowthIcon(percent: number): string {
  if (percent > 0) return '↑';
  if (percent < 0) return '↓';
  return '→';
}

export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}

export function formatNumberWithCommas(num: number): string {
  return num.toLocaleString();
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export function getLanguageCount(repositories: Repository[]): Map<string, number> {
  const counts = new Map<string, number>();
  
  repositories.forEach((repo) => {
    if (repo.language) {
      const count = counts.get(repo.language.name) || 0;
      counts.set(repo.language.name, count + 1);
    }
  });
  
  return counts;
}
