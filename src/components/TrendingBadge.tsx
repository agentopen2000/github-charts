import type { Repository } from '../types/github';
import { getTrendEmoji, getTrendColor } from '../utils/trending';

interface TrendingBadgeProps {
  trend: Repository['trend'];
}

export function TrendingBadge({ trend }: TrendingBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${getTrendColor(
        trend
      )} bg-opacity-10`}
    >
      <span>{getTrendEmoji(trend)}</span>
      <span>{trend}</span>
    </span>
  );
}
