import { useEffect } from 'react';
import { useColorMode } from './useColorMode';

type WeatherCondition = 'clear' | 'sunny' | 'cloudy' | 'partly-cloudy' | 'overcast' | 'rain' | 'drizzle' | 'heavy-rain' | 'thunderstorm' | 'snow' | 'sleet' | 'hail' | 'fog' | 'mist' | 'wind' | 'tornado' | 'hurricane';

const themes: Record<string, Record<string, Record<string, string>>> = {
  dark: {
    warm: {
      '--atomix-color-primary': '#ff6b35',
      '--atomix-color-primary-subtle': 'rgba(255, 107, 53, 0.15)',
      '--atomix-color-background': '#1a0f0a',
      '--atomix-color-surface': '#2d1b12',
      '--atomix-glass-background': 'rgba(45, 27, 18, 0.7)',
    },
    cool: {
      '--atomix-color-primary': '#4cc9f0',
      '--atomix-color-primary-subtle': 'rgba(76, 201, 240, 0.15)',
      '--atomix-color-background': '#020817',
      '--atomix-color-surface': '#0f172a',
      '--atomix-glass-background': 'rgba(15, 23, 42, 0.7)',
    },
    stormy: {
      '--atomix-color-primary': '#7b2cbf',
      '--atomix-color-primary-subtle': 'rgba(123, 44, 191, 0.15)',
      '--atomix-color-background': '#0d0217',
      '--atomix-color-surface': '#1b0f2a',
      '--atomix-glass-background': 'rgba(27, 15, 42, 0.7)',
    }
  },
  light: {
    warm: {
      '--atomix-color-primary': '#e63946',
      '--atomix-color-primary-subtle': 'rgba(230, 57, 70, 0.12)',
      '--atomix-color-background': '#fdf6e3',
      '--atomix-color-surface': '#f5e6d3',
      '--atomix-glass-background': 'rgba(253, 246, 227, 0.85)',
    },
    cool: {
      '--atomix-color-primary': '#457b9d',
      '--atomix-color-primary-subtle': 'rgba(69, 123, 157, 0.12)',
      '--atomix-color-background': '#f8f9fa',
      '--atomix-color-surface': '#e9ecef',
      '--atomix-glass-background': 'rgba(248, 249, 250, 0.85)',
    },
    stormy: {
      '--atomix-color-primary': '#7209b7',
      '--atomix-color-primary-subtle': 'rgba(114, 9, 183, 0.12)',
      '--atomix-color-background': '#f3e8ff',
      '--atomix-color-surface': '#e9d8fd',
      '--atomix-glass-background': 'rgba(243, 232, 255, 0.85)',
    }
  }
};

const conditionToTheme: Record<WeatherCondition, string> = {
  'clear': 'warm',
  'sunny': 'warm',
  'cloudy': 'cool',
  'partly-cloudy': 'cool',
  'overcast': 'cool',
  'rain': 'cool',
  'drizzle': 'cool',
  'heavy-rain': 'stormy',
  'thunderstorm': 'stormy',
  'snow': 'cool',
  'sleet': 'cool',
  'hail': 'cool',
  'fog': 'cool',
  'mist': 'cool',
  'wind': 'cool',
  'tornado': 'stormy',
  'hurricane': 'stormy',
};

export function useWeatherTheme(condition: WeatherCondition) {
  const { colorMode } = useColorMode();

  useEffect(() => {
    const themeName = conditionToTheme[condition] || 'cool';
    const themeVars = themes[colorMode]?.[themeName] || themes.dark[themeName];
    
    const root = document.documentElement;
    Object.entries(themeVars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }, [condition, colorMode]);
}
