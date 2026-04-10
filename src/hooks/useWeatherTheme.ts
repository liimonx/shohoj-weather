import { useEffect } from 'react';

type WeatherCondition = 'clear' | 'sunny' | 'cloudy' | 'partly-cloudy' | 'overcast' | 'rain' | 'drizzle' | 'heavy-rain' | 'thunderstorm' | 'snow' | 'sleet' | 'hail' | 'fog' | 'mist' | 'wind' | 'tornado' | 'hurricane';

const themes: Record<string, Record<string, string>> = {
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
  useEffect(() => {
    const themeName = conditionToTheme[condition] || 'cool';
    const themeVars = themes[themeName];
    
    const root = document.documentElement;
    Object.entries(themeVars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }, [condition]);
}
