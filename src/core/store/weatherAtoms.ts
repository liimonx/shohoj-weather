// Custom reactive state management system designed to work with Atomix UI components
interface WeatherData {
  current: unknown;
  hourly: unknown[];
  daily: unknown[];
  alerts: unknown[];
  location: unknown;
}

// Simple observable pattern for reactive state
class Observable<T> {
  private value: T;
  private listeners: Array<(value: T) => void> = [];

  constructor(initialValue: T) {
    this.value = initialValue;
  }

  get(): T {
    return this.value;
  }

  set(newValue: T): void {
    if (this.value !== newValue) {
      this.value = newValue;
      this.listeners.forEach(listener => listener(newValue));
    }
  }

  subscribe(listener: (value: T) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }
}

// Core state atoms using Observable pattern
export const currentLocationAtom = new Observable<string>('London');
export const unitAtom = new Observable<'celsius' | 'fahrenheit'>('celsius');
export const isLoadingAtom = new Observable<boolean>(false);
export const errorAtom = new Observable<string | null>(null);
export const lastFetchedAtom = new Observable<string | null>(null);
export const weatherDataAtom = new Observable<WeatherData | null>(null);

// UI state atoms
export const sidebarOpenAtom = new Observable<boolean>(false);
export const searchQueryAtom = new Observable<string>('');
export const activeTabAtom = new Observable<string>('current');
export const isMobileAtom = new Observable<boolean>(false);

// Location management
export const savedLocationsAtom = new Observable<string[]>([]);

// Reactive helpers for computed values
export const currentWeatherSelector = {
  get: () => weatherDataAtom.get()?.current || null
};

export const currentTemperatureSelector = {
  get: () => {
    const weatherData = weatherDataAtom.get();
    const unit = unitAtom.get();
    
    if (!weatherData?.current) return null;
    
    const temp = (weatherData.current as any).temp_c; // Assume structure
    return unit === 'fahrenheit' ? (temp * 9/5) + 32 : temp;
  }
};

export const isCurrentWeatherFetchedSelector = {
  get: () => !isLoadingAtom.get() && weatherDataAtom.get() !== null
};

export const currentWeatherThemeSelector = {
  get: () => {
    const weatherData = weatherDataAtom.get();
    if (!weatherData?.current) return 'clear';
    
    const condition = (weatherData.current as any).condition?.text?.toLowerCase() || '';
    
    if (condition.includes('rain') || condition.includes('drizzle')) return 'rainy';
    if (condition.includes('cloud')) return 'cloudy';
    if (condition.includes('snow') || condition.includes('ice')) return 'snowy';
    return 'clear';
  }
};

export const mobileViewSelector = {
  get: () => {
    const isMobile = isMobileAtom.get();
    const sidebarOpen = sidebarOpenAtom.get();
    
    return {
      isMobile,
      sidebarOpen: isMobile ? false : sidebarOpen,
      showFullDetails: !isMobile
    };
  }
};

// Action functions
export const addSavedLocation = (location: string) => {
  const currentLocations = savedLocationsAtom.get();
  if (!currentLocations.includes(location)) {
    savedLocationsAtom.set([...currentLocations, location]);
  }
};

export const removeSavedLocation = (location: string) => {
  const currentLocations = savedLocationsAtom.get();
  savedLocationsAtom.set(currentLocations.filter(loc => loc !== location));
};

export const setWeatherData = (data: WeatherData) => {
  weatherDataAtom.set(data);
  isLoadingAtom.set(false);
  errorAtom.set(null);
  lastFetchedAtom.set(new Date().toISOString());
};

export const setLoading = (loading: boolean) => {
  isLoadingAtom.set(loading);
};

export const setError = (error: string | null) => {
  errorAtom.set(error);
  isLoadingAtom.set(false);
  weatherDataAtom.set(null);
};

export const setLocation = (location: string) => {
  currentLocationAtom.set(location);
  weatherDataAtom.set(null);
  errorAtom.set(null);
};