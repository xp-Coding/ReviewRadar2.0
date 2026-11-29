import { useState, useEffect, createContext, useContext } from 'react';

const ThemeContext = createContext();
const THEME_STORAGE_KEY = 'reviewradar_theme_v1';

function getSystemTheme() {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

function applyThemeToDocument(preference) {
  const resolved = preference === 'system' ? getSystemTheme() : preference;
  const meta = document.querySelector('meta[name="color-scheme"]');

  if (meta) {
    meta.setAttribute('content', preference === 'system' ? 'light dark' : preference);
  }

  if (resolved === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  return resolved;
}

export function ThemeProvider({ children }) {
  const [themePreference, setThemePreference] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
      return 'system';
    } catch {
      return 'system';
    }
  });

  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  const resolvedTheme = themePreference === 'system' ? systemTheme : themePreference;

  useEffect(() => {
    applyThemeToDocument(themePreference);
    try {
      if (themePreference === 'system') {
        localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        localStorage.setItem(THEME_STORAGE_KEY, themePreference);
      }
    } catch (e) {
      console.error('Unable to persist theme preference', e);
    }
  }, [themePreference, systemTheme]);

  // Listen for OS theme changes & cross-tab storage updates
  useEffect(() => {
    const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const handleMediaChange = (e) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    const handleStorage = (e) => {
      if (e.key === THEME_STORAGE_KEY) {
        setThemePreference(e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'system');
      }
    };

    mq?.addEventListener('change', handleMediaChange);
    window.addEventListener('storage', handleStorage);
    return () => {
      mq?.removeEventListener('change', handleMediaChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Two-state quick toggle that reverts to 'system' when target matches OS preference
  const toggleTheme = () => {
    const target = resolvedTheme === 'dark' ? 'light' : 'dark';
    if (target === systemTheme) {
      setThemePreference('system');
    } else {
      setThemePreference(target);
    }
  };

  const setTheme = (next) => {
    if (next === 'system' || next === 'light' || next === 'dark') {
      setThemePreference(next);
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme: resolvedTheme,
        themePreference,
        systemTheme,
        setTheme,
        toggleTheme,
        isDark: resolvedTheme === 'dark'
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    return {
      theme: 'light',
      themePreference: 'system',
      systemTheme: 'light',
      setTheme: () => {},
      toggleTheme: () => {},
      isDark: false
    };
  }
  return context;
}
