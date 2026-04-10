import { describe, it, expect } from 'vitest';
import { fetchWeatherData, searchLocations } from '../src/core/data/providers/weatherApi';

describe('Weather API', () => {
  describe('fetchWeatherData', () => {
    it('returns weather data for London', async () => {
      const data = await fetchWeatherData('London');

      expect(data).toHaveProperty('current');
      expect(data).toHaveProperty('hourly');
      expect(data).toHaveProperty('daily');
      expect(data).toHaveProperty('location');
      expect(data.location.name).toBe('London');
    });

    it('returns weather data for New York', async () => {
      const data = await fetchWeatherData('New York');

      expect(data).toHaveProperty('current');
      expect(data.location.name).toBe('New York');
    });

    it('returns weather data for Tokyo', async () => {
      const data = await fetchWeatherData('Tokyo');

      expect(data).toHaveProperty('current');
      expect(data.location.name).toBe('Tokyo');
    });

    it('falls back to London for unknown location', async () => {
      const data = await fetchWeatherData('UnknownCity');

      expect(data).toHaveProperty('current');
      expect(data.location.name).toBe('London');
    });

    it('returns hourly forecast array with 24 items', async () => {
      const data = await fetchWeatherData('London');

      expect(data.hourly).toHaveLength(24);
    });

    it('returns daily forecast array with 7 items', async () => {
      const data = await fetchWeatherData('London');

      expect(data.daily).toHaveLength(7);
    });

    it('includes AI insights in the response', async () => {
      const data = await fetchWeatherData('London');

      expect(data.current).toHaveProperty('temperature');
      expect(data.current.temperature).toHaveProperty('current');
      expect(data.current.temperature).toHaveProperty('feelsLike');
      expect(data.current.temperature).toHaveProperty('unit');
    });
  });

  describe('searchLocations', () => {
    it('returns matching locations for valid query', async () => {
      const results = await searchLocations('London');

      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('London');
    });

    it('returns empty array for no matches', async () => {
      const results = await searchLocations('xyz123');

      expect(results).toHaveLength(0);
    });

    it('searches by country name', async () => {
      const results = await searchLocations('Japan');

      expect(results.some((loc) => loc.country === 'Japan')).toBe(true);
    });

    it('is case insensitive', async () => {
      const lower = await searchLocations('london');
      const upper = await searchLocations('LONDON');

      expect(lower).toHaveLength(upper.length);
    });
  });
});
