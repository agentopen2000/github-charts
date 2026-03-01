import { ExternalLink } from 'lucide-react';
import type { Repository } from '../types/github';
import { TrendingBadge } from './TrendingBadge';
import { Sparkline } from './Sparkline';
import { RepoCard } from './RepoCard';
import {
  formatNumberWithCommas,
  getGrowthBadgeColor,
  getGrowthIcon,
} from '../utils/trending';

interface LeaderboardProps {
  repositories: Repository[];
}

export function Leaderboard({ repositories }: LeaderboardProps) {
  return (
    <>
      {/* Desktop Table View */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                Rank
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                Repository
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                7D Stars
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                7D Contributors
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                7D Commits
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                Total Stars
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {repositories.map((repo) => (
              <tr
                key={repo.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                {/* Rank */}
                <td className="px-4 py-4">
                  <span className="text-lg font-bold text-gray-500 dark:text-gray-400">
                    #{repo.rank}
                  </span>
                </td>

                {/* Repository */}
                <td className="px-4 py-4">
                  <div className="flex items-start gap-2 mb-1">
                    <TrendingBadge trend={repo.trend} />
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                    >
                      {repo.fullName}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    {repo.language && (
                      <>
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: repo.language.color }}
                        />
                        <span>{repo.language.name}</span>
                        <span>•</span>
                      </>
                    )}
                    <span className="line-clamp-1">{repo.description}</span>
                  </div>
                </td>

                {/* 7D Stars */}
                <td className="px-4 py-4">
                  <div className="space-y-1">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold ${getGrowthBadgeColor(
                        repo.metrics.stars7d.percent
                      )}`}
                    >
                      {getGrowthIcon(repo.metrics.stars7d.percent)}
                      {Math.abs(repo.metrics.stars7d.percent)}%
                    </span>
                    {repo.sparklineData && (
                      <div>
                        <Sparkline
                          data={repo.sparklineData}
                          color={
                            repo.metrics.stars7d.percent > 0 ? '#10b981' : '#6b7280'
                          }
                        />
                      </div>
                    )}
                  </div>
                </td>

                {/* 7D Contributors */}
                <td className="px-4 py-4">
                  <div className="space-y-1">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold ${getGrowthBadgeColor(
                        repo.metrics.contributors7d.percent
                      )}`}
                    >
                      {getGrowthIcon(repo.metrics.contributors7d.percent)}
                      {Math.abs(repo.metrics.contributors7d.percent)}%
                    </span>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      +{repo.metrics.contributors7d.absolute}
                    </div>
                  </div>
                </td>

                {/* 7D Commits */}
                <td className="px-4 py-4">
                  <div className="space-y-1">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold ${getGrowthBadgeColor(
                        repo.metrics.commits7d.percent
                      )}`}
                    >
                      {getGrowthIcon(repo.metrics.commits7d.percent)}
                      {Math.abs(repo.metrics.commits7d.percent)}%
                    </span>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      +{repo.metrics.commits7d.absolute}
                    </div>
                  </div>
                </td>

                {/* Total Stars */}
                <td className="px-4 py-4">
                  <span className="text-lg font-bold font-mono text-gray-900 dark:text-gray-100">
                    {formatNumberWithCommas(repo.stars)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile/Tablet Card View */}
      <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
        {repositories.map((repo) => (
          <RepoCard key={repo.id} repo={repo} />
        ))}
      </div>
    </>
  );
}
