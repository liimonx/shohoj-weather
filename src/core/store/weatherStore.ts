import { create } from 'zustand';

interface WeatherData {
  current: unknown;
  hourly: unknown[];
  daily: unknown[];
  alerts: unknown[];
  location: unknown;
}

interface WeatherStore {
  currentLocation: string;
  unit: 'celsius' | 'fahrenheit';
  weatherData: WeatherData | null;
  isLoading: boolean;
  error: string | null;
  lastFetched: string | null;
  setLocation: (location: string) => void;
  setUnit: (unit: 'celsius' | 'fahrenheit') => void;
  setWeatherData: (data: WeatherData) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearWeatherData: () => void;
}

const useWeatherStore = create<WeatherStore>((set) => ({
  currentLocation: 'London',
  unit: 'celsius',
  weatherData: null,
  isLoading: false,
  error: null,
  lastFetched: null,

  setLocation: (location: string) =>
    set({
      currentLocation: location,
      weatherData: null,
      error: null,
    }),

  setUnit: (unit: 'celsius' | 'fahrenheit') => set({ unit }),

  setWeatherData: (data: WeatherData) =>
    set({
      weatherData: data,
      isLoading: false,
      error: null,
      lastFetched: new Date().toISOString(),
    }),

  setLoading: (loading: boolean) =>
    set({
      isLoading: loading,
    }),

  setError: (error: string | null) =>
    set({
      error,
      isLoading: false,
      weatherData: null,
    }),

  clearWeatherData: () =>
    set({
      weatherData: null,
      error: null,
      lastFetched: null,
    }),
}));

export { useWeatherStore };
