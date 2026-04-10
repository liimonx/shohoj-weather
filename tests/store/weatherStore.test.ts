import { describe, it, expect } from 'vitest';
import { useWeatherStore } from '../src/core/store/weatherStore';

describe('Weather Store', () => {
  it('has initial state', () => {
    const state = useWeatherStore.getState();

    expect(state.currentLocation).toBe('London');
    expect(state.weatherData).toBeNull();
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('setLocation updates currentLocation', () => {
    const { setLocation } = useWeatherStore.getState();
    setLocation('Tokyo');

    expect(useWeatherStore.getState().currentLocation).toBe('Tokyo');
  });

  it('setWeatherData updates weather data and clears error', () => {
    const mockData = {
      current: {
        location: { name: 'London' } as any,
        temperature: { current: 20, feelsLike: 18, high: 22, low: 15, unit: 'celsius' as const },
        condition: 'sunny' as const,
        description: 'Clear sky',
        humidity: 65,
        wind: { speed: 10, direction: 'N', degrees: 0, unit: 'kmh' as const },
        pressure: 1013,
        visibility: 10,
        uvIndex: 5,
        cloudCover: 20,
        precipitation: { probability: 10, amount: 0, type: 'none' as const },
        sunrise: '06:00',
        sunset: '18:00',
        lastUpdated: new Date().toISOString(),
      },
      hourly: [],
      daily: [],
      alerts: [],
      location: { name: 'London', region: 'England', country: 'UK', coordinates: { lat: 0, lon: 0 }, timezone: 'GMT', localtime: '' },
    };

    const { setWeatherData } = useWeatherStore.getState();
    setWeatherData(mockData);

    const state = useWeatherStore.getState();
    expect(state.weatherData).toEqual(mockData);
    expect(state.error).toBeNull();
    expect(state.isLoading).toBe(false);
    expect(state.lastFetched).not.toBeNull();
  });

  it('setLoading updates loading state', () => {
    const { setLoading } = useWeatherStore.getState();
    setLoading(true);

    expect(useWeatherStore.getState().isLoading).toBe(true);
  });

  it('setError updates error and clears data', () => {
    const { setError } = useWeatherStore.getState();
    setError('Network error');

    const state = useWeatherStore.getState();
    expect(state.error).toBe('Network error');
    expect(state.weatherData).toBeNull();
    expect(state.isLoading).toBe(false);
  });

  it('clearWeatherData resets state', () => {
    const { clearWeatherData } = useWeatherStore.getState();
    clearWeatherData();

    const state = useWeatherStore.getState();
    expect(state.weatherData).toBeNull();
    expect(state.error).toBeNull();
    expect(state.lastFetched).toBeNull();
  });
});
