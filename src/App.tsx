import { useEffect, useMemo } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Header } from './components/Header';
import { DemoBanner } from './components/DemoBanner';
import { EcosystemStats } from './components/EcosystemStats';
import { Filters } from './components/Filters';
import { Leaderboard } from './components/Leaderboard';
import { useLeaderboard, useEcosystemStats, useDemoMode } from './api/hooks';
import { useFiltersStore } from './stores/filters';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: true,
      retry: 3,
    },
  },
});

function GitHubChartsApp() {
  const { data: repositories, isLoading, error, refetch, isRefetching } = useLeaderboard();
  const { data: isDemoMode } = useDemoMode();
  const { languages, searchQuery, darkMode } = useFiltersStore();

  // Apply dark mode on mount
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    }
  }, [darkMode]);

  // Filter repositories
  const filteredRepositories = useMemo(() => {
    if (!repositories) return [];

    let filtered = repositories;

    // Filter by language
    if (languages.length > 0) {
      filtered = filtered.filter(
        (repo) => repo.language && languages.includes(repo.language.name)
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (repo) =>
          repo.fullName.toLowerCase().includes(query) ||
          repo.description.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [repositories, languages, searchQuery]);

  const { data: ecosystemStats } = useEcosystemStats(repositories);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Failed to load data
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {error instanceof Error ? error.message : 'An error occurred'}
          </p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header onRefresh={() => refetch()} isRefreshing={isRefetching} />
      
      {isDemoMode && <DemoBanner />}

      {ecosystemStats && <EcosystemStats stats={ecosystemStats} />}

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row">
        {/* Sidebar */}
        {repositories && repositories.length > 0 && (
          <aside className="md:sticky md:top-[73px] md:h-[calc(100vh-73px)] md:overflow-y-auto">
            <Filters repositories={repositories} />
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1">
          {isLoading ? (
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-600 dark:text-gray-400">
                  Loading repositories...
                </p>
              </div>
            </div>
          ) : filteredRepositories.length > 0 ? (
            <>
              {(languages.length > 0 || searchQuery) && (
                <div className="px-4 py-3 bg-blue-50 dark:bg-gray-800 border-b border-blue-200 dark:border-gray-700">
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Showing {filteredRepositories.length} of {repositories?.length || 0}{' '}
                    repositories
                  </p>
                </div>
              )}
              <Leaderboard repositories={filteredRepositories} />
            </>
          ) : (
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <div className="text-6xl mb-4">🔍</div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                  No repositories found
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Try adjusting your filters or search query
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <GitHubChartsApp />
    </QueryClientProvider>
  );
}
