import { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { useWeatherStore } from '@hooks/useWeatherState';
import { useWeatherData } from '@hooks/useWeatherData';
import { useWeatherSync } from '@hooks/useWeatherSync';
import { CurrentConditions } from '@components/organisms/CurrentConditions';
import { ForecastPanel } from '@components/organisms/ForecastPanel';
import { AIInsightsPanel } from '@components/organisms/AIInsightsPanel';
import { DashboardGrid } from '@components/organisms/DashboardGrid';
import { Header } from '@components/molecules/Header';
import { Loader } from '@components/atoms/Loader';
import { ErrorBoundary } from '@components/organisms/ErrorBoundary';
import { aiWeatherService, type WeatherInsight } from '@core/ai';
import { useAnalytics } from '@utils/monitoring';
import { SavedLocations } from '@components/organisms/SavedLocations';
import { useWeatherTheme } from '@hooks/useWeatherTheme';

// Lazy load heavy components for performance optimization
const WeatherAnimation = lazy(() => import('@components/organisms/WeatherAnimation').then(module => ({ default: module.WeatherAnimation })));
const WeatherMap = lazy(() => import('@components/organisms/WeatherMap').then(module => ({ default: module.WeatherMap })));

interface HourlyForecast {
  time: string;
  datetime: string;
  temperature: number;
  feelsLike: number;
  condition: string;
  description: string;
  humidity: number;
  wind: { speed: number; direction: string; degrees: number };
  precipitation: { probability: number; amount: number };
  uvIndex: number;
  cloudCover: number;
}


function App() {
  const { currentLocation, setLocation, unit, setUnit, isLoading, error } = useWeatherStore();
  const { data, refetch } = useWeatherData(currentLocation);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Apply dynamic theme based on weather
  useWeatherTheme(data?.current.condition as any);
  const [savedLocations, setSavedLocations] = useState<string[]>(() => {
    const saved = localStorage.getItem('shohoj_saved_locations');
    return saved ? JSON.parse(saved) : [];
  });
  
  const { trackView, trackWeatherSearch } = useAnalytics();

  // Persist saved locations
  useEffect(() => {
    localStorage.setItem('shohoj_saved_locations', JSON.stringify(savedLocations));
  }, [savedLocations]);

  const handleAddLocation = (loc: string) => {
    if (!savedLocations.includes(loc)) {
      setSavedLocations([...savedLocations, loc]);
    }
  };

  const handleRemoveLocation = (loc: string) => {
    setSavedLocations(savedLocations.filter(l => l !== loc));
  };

  const handleSelectLocation = (loc: string) => {
    setLocation(loc);
    setIsSidebarOpen(false);
  };

  // Initialize weather sync (Phase 4)
  useWeatherSync({ interval: 1000 * 60 * 10 }); // Sync every 10 mins

  // Analytics tracking
  useEffect(() => {
    trackView('Dashboard');
  }, [trackView]);

  useEffect(() => {
    if (currentLocation) {
      trackWeatherSearch(currentLocation);
    }
  }, [currentLocation, trackWeatherSearch]);

  useEffect(() => {
    const defaultLocation = import.meta.env.VITE_DEFAULT_LOCATION || 'London';
    if (!currentLocation) {
      setLocation(defaultLocation);
    }
    setIsInitialized(true);
  }, [currentLocation, setLocation]);

  const insights: WeatherInsight[] = useMemo(() => {
    if (!data) return [];

    const context = {
      temperature: data.current.temperature.current,
      feelsLike: data.current.temperature.feelsLike,
      humidity: data.current.humidity,
      windSpeed: data.current.wind.speed,
      uvIndex: data.current.uvIndex,
      visibility: data.current.visibility,
      pressure: data.current.pressure,
      cloudCover: data.current.cloudCover,
      precipitation: data.current.precipitation.probability,
      condition: data.current.condition,
      hour: new Date().getHours(),
      month: new Date().getMonth() + 1,
      location: data.current.location.name,
    };

    return aiWeatherService.generateInsights(context);
  }, [data]);

  if (!isInitialized || isLoading) {
    return (
      <div className="u-flex u-flex-column u-items-center u-justify-center u-min-h-100vh">
        <Loader size="lg" label="Loading weather data..." variant="primary" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorBoundary
        message="Failed to load weather data"
        onRetry={() => refetch()}
      >
        <div />
      </ErrorBoundary>
    );
  }

  const weather = data;

  return (
    <ErrorBoundary>
      <div className="u-relative u-min-h-100vh u-w-100">
        <Suspense fallback={null}>
          <WeatherAnimation condition={weather.current.condition as any} />
        </Suspense>
        
        <div className="u-relative u-z-1 u-max-w-1200 u-mx-auto u-p-4">
          <Header 
            onOpenSidebar={() => setIsSidebarOpen(true)}
          />
          
          <main className="u-w-100 u-mt-4">
            <DashboardGrid>
              <CurrentConditions weather={weather} />
              <ForecastPanel forecasts={weather.hourly} isLoading={isLoading} />
              <AIInsightsPanel insights={insights} />
              <Suspense fallback={<div className="u-flex u-items-center u-justify-center u-bg-dark u-rounded" style={{ height: '450px' }}><Loader variant="light" label="Loading map..." /></div>}>
                <WeatherMap 
                  location={weather.current.location.name} 
                  lat={weather.current.location.coordinates.lat} 
                  lon={weather.current.location.coordinates.lon} 
                />
              </Suspense>
            </DashboardGrid>
          </main>

          <footer className="u-mt-8 u-py-8 u-border-solid u-border-0 u-border-t u-border-secondary-subtle u-text-center">
            <p className="u-fs-sm u-opacity-50">
              © 2026 Shohoj Weather. Powered by Atomix Design System.
            </p>
            <div className="u-flex u-justify-center u-gap-4 u-mt-2">
              <a href="#" className="u-fs-xs u-text-primary u-opacity-75 hover:u-opacity-100">Privacy Policy</a>
              <a href="#" className="u-fs-xs u-text-primary u-opacity-75 hover:u-opacity-100">Terms of Service</a>
              <a href="#" className="u-fs-xs u-text-primary u-opacity-75 hover:u-opacity-100">Contact Us</a>
            </div>
          </footer>
        </div>

        <SavedLocations 
          isOpen={isSidebarOpen}
          onOpenChange={setIsSidebarOpen}
          locations={savedLocations}
          onSelect={handleSelectLocation}
          onRemove={handleRemoveLocation}
          onAdd={handleAddLocation}
          currentLocation={currentLocation}
          currentUnit={unit}
          onUnitChange={setUnit}
        />
      </div>
    </ErrorBoundary>
  );
}

export default App;

