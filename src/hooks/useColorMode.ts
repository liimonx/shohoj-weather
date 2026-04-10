import { useState, useEffect } from 'react';

export type ColorMode = 'light' | 'dark';

export function useColorMode() {
  const [colorMode, setColorMode] = useState<ColorMode>(() => {
    // Check localStorage first, then system preference
    const saved = localStorage.getItem('shohoj-color-mode') as ColorMode;
    if (saved) return saved;
    
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return systemPrefersDark ? 'dark' : 'light';
  });

  useEffect(() => {
    // Apply color mode to document
    document.documentElement.setAttribute('data-color-mode', colorMode);
    localStorage.setItem('shohoj-color-mode', colorMode);
  }, [colorMode]);

  const toggleColorMode = () => {
    setColorMode(prev => prev === 'light' ? 'dark' : 'light');
  };

  return { 
    colorMode, 
    setColorMode, 
    toggleColorMode,
    isDark: colorMode === 'dark',
    isLight: colorMode === 'light'
  };
}