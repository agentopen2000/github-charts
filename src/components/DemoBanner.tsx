import { Info, Github, ExternalLink } from 'lucide-react';

export function DemoBanner() {
  return (
    <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              <Info className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm sm:text-base">
                📊 Demo Mode - Using mock data
              </p>
              <p className="text-xs sm:text-sm opacity-90 mt-0.5">
                Add a GitHub token for live data and avoid rate limits
              </p>
            </div>
          </div>
          <a
            href="https://github.com/settings/tokens/new?description=GitHub%20Charts&scopes=public_repo"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-sm font-medium backdrop-blur-sm border border-white/30"
          >
            <Github className="w-4 h-4" />
            <span className="hidden sm:inline">Get GitHub Token</span>
            <span className="sm:hidden">Get Token</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}

export function DemoBannerInstructions() {
  return (
    <div className="bg-blue-50 dark:bg-gray-800 border border-blue-200 dark:border-gray-700 rounded-lg p-4 mb-6 mx-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2">
        <Github className="w-5 h-5" />
        How to add your GitHub token
      </h3>
      <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300">
        <li>
          <a
            href="https://github.com/settings/tokens/new?description=GitHub%20Charts&scopes=public_repo"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Create a new GitHub Personal Access Token
          </a>
          {' '}(select "public_repo" scope)
        </li>
        <li>
          Copy the token (it starts with <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">ghp_</code>)
        </li>
        <li>
          Create a <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">.env</code> file in the project root
        </li>
        <li>
          Add: <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">VITE_GITHUB_TOKEN=your_token_here</code>
        </li>
        <li>Restart the dev server and refresh the page</li>
      </ol>
      <p className="text-xs text-gray-600 dark:text-gray-400 mt-3">
        💡 With a token, you get 5,000 API requests per hour instead of just 60. Your data will be real-time!
      </p>
    </div>
  );
}
