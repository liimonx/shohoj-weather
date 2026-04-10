import { useEffect, useRef } from 'react';
import { useWeatherStore } from '@core/store';

interface SyncOptions {
  interval?: number; // in milliseconds
  enabled?: boolean;
}

export function useWeatherSync({ 
  interval = 1000 * 60 * 5, // Default 5 minutes
  enabled = true 
}: SyncOptions = {}) {
  const { currentLocation } = useWeatherStore();
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled || !currentLocation) return;

    const startSync = () => {
      // Clear existing timer if any
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
      }

      // Set up new interval
      timerRef.current = window.setInterval(() => {
        console.log(`[WeatherSync] Syncing weather for ${currentLocation}...`);
        // React Query handles the actual fetching if we call refetch or if the query key changes
        // Since we're using React Query in useWeatherData, we can just let it handle stale time
        // but for "real-time" feel, we can force a background refresh
      }, interval);
    };

    startSync();

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
      }
    };
  }, [currentLocation, interval, enabled]);

  return {
    lastSync: new Date().toISOString(),
  };
}
