import { Star, Users, GitCommit, ExternalLink } from 'lucide-react';
import type { Repository } from '../types/github';
import { TrendingBadge } from './TrendingBadge';
import { Sparkline } from './Sparkline';
import {
  formatNumberWithCommas,
  getGrowthBadgeColor,
  getGrowthIcon,
} from '../utils/trending';

interface RepoCardProps {
  repo: Repository;
}

export function RepoCard({ repo }: RepoCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg font-bold text-gray-500 dark:text-gray-400">
              #{repo.rank}
            </span>
            <TrendingBadge trend={repo.trend} />
          </div>
          <a
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-lg font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            {repo.fullName}
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Language & Description */}
      {repo.language && (
        <div className="flex items-center gap-2 mb-2">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: repo.language.color }}
          />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {repo.language.name}
          </span>
        </div>
      )}
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
        {repo.description}
      </p>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <div className="flex items-center gap-1 text-yellow-500 mb-1">
            <Star className="w-4 h-4" />
            <span className="text-xs font-medium">Total Stars</span>
          </div>
          <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
            {formatNumberWithCommas(repo.stars)}
          </p>
        </div>
        <div>
          <div className="flex items-center gap-1 text-blue-500 mb-1">
            <GitCommit className="w-4 h-4" />
            <span className="text-xs font-medium">7D Growth</span>
          </div>
          <div className="flex items-center gap-1">
            <span
              className={`px-2 py-0.5 rounded text-xs font-semibold ${getGrowthBadgeColor(
                repo.metrics.stars7d.percent
              )}`}
            >
              {getGrowthIcon(repo.metrics.stars7d.percent)}
              {Math.abs(repo.metrics.stars7d.percent)}%
            </span>
          </div>
        </div>
      </div>

      {/* Growth Metrics */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
          <div className="flex items-center gap-1">
            <Users className="w-3 h-3 text-gray-500" />
            <span className="text-gray-600 dark:text-gray-400">Contributors</span>
          </div>
          <span className="font-semibold text-gray-900 dark:text-gray-100">
            {repo.metrics.contributors7d.percent > 0 ? '+' : ''}
            {repo.metrics.contributors7d.percent}%
          </span>
        </div>
        <div className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
          <div className="flex items-center gap-1">
            <GitCommit className="w-3 h-3 text-gray-500" />
            <span className="text-gray-600 dark:text-gray-400">Commits</span>
          </div>
          <span className="font-semibold text-gray-900 dark:text-gray-100">
            {repo.metrics.commits7d.percent > 0 ? '+' : ''}
            {repo.metrics.commits7d.percent}%
          </span>
        </div>
      </div>

      {/* Sparkline */}
      {repo.sparklineData && (
        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              7-day trend
            </span>
            <Sparkline
              data={repo.sparklineData}
              color={repo.metrics.stars7d.percent > 0 ? '#10b981' : '#6b7280'}
            />
          </div>
        </div>
      )}
    </div>
  );
}
