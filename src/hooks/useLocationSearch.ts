import { useQuery } from '@tanstack/react-query';
import { searchLocations } from '@core/data';

export function useLocationSearch(query: string) {
  return useQuery({
    queryKey: ['locations', query],
    queryFn: () => searchLocations(query),
    enabled: query.length >= 2,
    staleTime: 1000 * 60 * 30,
  });
}
