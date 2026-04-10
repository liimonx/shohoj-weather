import { useQuery } from '@tanstack/react-query';
import { fetchWeatherData } from '@core/data';
import { useWeatherStore } from '@core/store';

export function useWeatherData(location?: string) {
  const { setWeatherData, setLoading, setError } = useWeatherStore();

  const query = useQuery({
    queryKey: ['weather', location],
    queryFn: async () => {
      setLoading(true);
      try {
        const data = await fetchWeatherData(location || 'London');
        setWeatherData(data);
        return data;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch weather data';
        setError(message);
        throw err;
      }
    },
    enabled: Boolean(location),
    staleTime: 1000 * 60 * 5,
    retry: 2,
  });

  return query;
}
