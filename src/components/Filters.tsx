import { useFiltersStore } from '../stores/filters';
import type { Repository } from '../types/github';
import { getLanguageCount } from '../utils/trending';

interface FiltersProps {
  repositories: Repository[];
}

export function Filters({ repositories }: FiltersProps) {
  const { languages, toggleLanguage, clearFilters } = useFiltersStore();
  const languageCounts = getLanguageCount(repositories);
  
  // Sort languages by count, descending
  const sortedLanguages = Array.from(languageCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20); // Top 20 languages

  return (
    <div className="w-full md:w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Languages ({sortedLanguages.length})
        </h3>
        {languages.length > 0 && (
          <button
            onClick={clearFilters}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="space-y-2">
        {sortedLanguages.map(([langName, count]) => {
          const langData = repositories.find(r => r.language?.name === langName)?.language;
          const isSelected = languages.includes(langName);

          return (
            <label
              key={langName}
              className="flex items-center gap-2 p-2 rounded hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggleLanguage(langName)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <div className="flex items-center gap-2 flex-1">
                {langData?.color && (
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: langData.color }}
                  />
                )}
                <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">
                  {langName}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {count}
                </span>
              </div>
            </label>
          );
        })}
      </div>

      {languages.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Active filters:
          </p>
          <div className="flex flex-wrap gap-2 mt-2">
            {languages.map((lang) => (
              <span
                key={lang}
                className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs"
              >
                {lang}
                <button
                  onClick={() => toggleLanguage(lang)}
                  className="hover:text-blue-600 dark:hover:text-blue-300"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
