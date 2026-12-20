import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);
export const THEME_ORDER = ['snowy', 'dark', 'light'];

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('moodify_theme');
    return THEME_ORDER.includes(saved) ? saved : 'snowy';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'snowy') {
      root.classList.add('dark', 'snowy');
    } else if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('snowy');
    } else {
      root.classList.remove('dark', 'snowy');
    }
    localStorage.setItem('moodify_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const idx = THEME_ORDER.indexOf(prev);
      return THEME_ORDER[(idx + 1) % THEME_ORDER.length];
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
