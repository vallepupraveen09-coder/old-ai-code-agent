import { create } from 'zustand';
import { LOCAL_STORAGE_KEYS } from '../constants';

type Theme = 'light' | 'dark' | 'system';

interface ThemeStore {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  initialize: () => void;
}

const getSystemTheme = (): 'light' | 'dark' => {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
};

const applyTheme = (resolved: 'light' | 'dark') => {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(resolved);
};

export const useThemeStore = create<ThemeStore>((set, get) => ({
  theme: 'dark',
  resolvedTheme: 'dark',

  setTheme: (theme: Theme) => {
    const resolved = theme === 'system' ? getSystemTheme() : theme;
    applyTheme(resolved);
    localStorage.setItem(LOCAL_STORAGE_KEYS.THEME, theme);
    set({ theme, resolvedTheme: resolved });
  },

  toggleTheme: () => {
    const { resolvedTheme } = get();
    const newTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
    get().setTheme(newTheme);
  },

  initialize: () => {
    const stored = (localStorage.getItem(LOCAL_STORAGE_KEYS.THEME) as Theme) || 'dark';
    const resolved = stored === 'system' ? getSystemTheme() : stored;
    applyTheme(resolved);
    set({ theme: stored, resolvedTheme: resolved });

    // Listen for system theme changes
    if (stored === 'system') {
      window
        .matchMedia('(prefers-color-scheme: dark)')
        .addEventListener('change', (e) => {
          const newResolved = e.matches ? 'dark' : 'light';
          applyTheme(newResolved);
          set({ resolvedTheme: newResolved });
        });
    }
  },
}));
