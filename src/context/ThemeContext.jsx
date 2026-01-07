import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { defaultThemeKey, themes } from '../theme';

const ThemeContext = createContext(null);
const STORAGE_KEY = 'keystage-theme';

const resolveTheme = () => {
  if (typeof window === 'undefined') {
    return defaultThemeKey;
  }
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored && themes[stored] ? stored : defaultThemeKey;
};

export const ThemeProvider = ({ children }) => {
  const [themeKey, setThemeKey] = useState(() => resolveTheme());

  useEffect(() => {
    document.documentElement.dataset.theme = themeKey;
    window.localStorage.setItem(STORAGE_KEY, themeKey);
  }, [themeKey]);

  const value = useMemo(() => ({
    themeKey,
    theme: themes[themeKey],
    setThemeKey,
  }), [themeKey]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
