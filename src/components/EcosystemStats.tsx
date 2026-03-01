import { TrendingUp } from 'lucide-react';
import type { EcosystemStats as StatsType } from '../types/github';
import { formatNumberWithCommas, formatRelativeTime } from '../utils/trending';

interface EcosystemStatsProps {
  stats: StatsType;
}

export function EcosystemStats({ stats }: EcosystemStatsProps) {
  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-900 border-b border-gray-200 dark:border-gray-700 p-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Stars */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Total Stars
          </h3>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
            {formatNumberWithCommas(stats.totalStars)}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Across {stats.totalRepos} repos
          </p>
        </div>

        {/* 7D Growth */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
            7D Growth
          </h3>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
            +{formatNumberWithCommas(stats.growth7d.stars.absolute)}
          </p>
          <div className="flex items-center gap-1 mt-1">
            <TrendingUp className="w-4 h-4 text-green-500" />
            <span className="text-xs font-semibold text-green-500">
              +{stats.growth7d.stars.percent.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* 30D Growth (Mock for now) */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
            30D Growth
          </h3>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
            +{formatNumberWithCommas(Math.round(stats.growth7d.stars.absolute * 4.2))}
          </p>
          <div className="flex items-center gap-1 mt-1">
            <TrendingUp className="w-4 h-4 text-green-500" />
            <span className="text-xs font-semibold text-green-500">
              +{(stats.growth7d.stars.percent * 3.8).toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Last Updated */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Last Updated
          </h3>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
            {formatRelativeTime(stats.lastUpdated)}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Next update in 5m
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
