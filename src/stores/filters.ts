import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface FiltersState {
  languages: string[];
  searchQuery: string;
  darkMode: boolean;
  setLanguages: (languages: string[]) => void;
  toggleLanguage: (language: string) => void;
  setSearchQuery: (query: string) => void;
  toggleDarkMode: () => void;
  clearFilters: () => void;
}

export const useFiltersStore = create<FiltersState>()(
  persist(
    (set) => ({
      languages: [],
      searchQuery: '',
      darkMode: false,
      
      setLanguages: (languages) => set({ languages }),
      
      toggleLanguage: (language) =>
        set((state) => ({
          languages: state.languages.includes(language)
            ? state.languages.filter((l) => l !== language)
            : [...state.languages, language],
        })),
      
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      
      toggleDarkMode: () =>
        set((state) => {
          const newMode = !state.darkMode;
          // Update document class for Tailwind
          if (newMode) {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
          return { darkMode: newMode };
        }),
      
      clearFilters: () => set({ languages: [], searchQuery: '' }),
    }),
    {
      name: 'github-charts-filters',
      partialize: (state) => ({
        darkMode: state.darkMode,
      }),
    }
  )
);
