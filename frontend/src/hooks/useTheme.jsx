import { useState, useEffect, createContext, useContext } from 'react';
import { useWorkspace } from './useWorkspace';

const ThemeContext = createContext();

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
  const { settings, saveUserSettings } = useWorkspace();
  const [themePreference, setThemePreference] = useState(settings?.theme || 'system');
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  // Sync theme when MongoDB settings finish loading
  useEffect(() => {
    if (settings?.theme === 'light' || settings?.theme === 'dark' || settings?.theme === 'system') {
      setThemePreference(settings.theme);
    }
  }, [settings?.theme]);

  const resolvedTheme = themePreference === 'system' ? systemTheme : themePreference;

  useEffect(() => {
    applyThemeToDocument(themePreference);
  }, [themePreference, systemTheme]);

  useEffect(() => {
    const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const handleMediaChange = (e) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    mq?.addEventListener('change', handleMediaChange);
    return () => mq?.removeEventListener('change', handleMediaChange);
  }, []);

  const setTheme = (next) => {
    if (next === 'system' || next === 'light' || next === 'dark') {
      setThemePreference(next);
      saveUserSettings({ theme: next }).catch(() => {});
    }
  };

  const toggleTheme = () => {
    const target = resolvedTheme === 'dark' ? 'light' : 'dark';
    const nextPref = target === systemTheme ? 'system' : target;
    setTheme(nextPref);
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
