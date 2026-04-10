import { useState, useEffect, useCallback } from 'react';
import { 
  currentLocationAtom, 
  unitAtom, 
  weatherDataAtom, 
  isLoadingAtom, 
  errorAtom,
  searchQueryAtom,
  sidebarOpenAtom,
  currentWeatherSelector,
  currentTemperatureSelector,
  isCurrentWeatherFetchedSelector,
  mobileViewSelector,
  setLocation,
  setWeatherData,
  setLoading,
  setError,
  addSavedLocation,
  removeSavedLocation
} from '../core/store/weatherAtoms';

// Custom hook for using Observable values reactively
function useObservable<T>(observable: { get: () => T; subscribe: (listener: (value: T) => void) => () => void }): T {
  const [value, setValue] = useState<T>(observable.get());

  useEffect(() => {
    const unsubscribe = observable.subscribe(setValue);
    return unsubscribe;
  }, [observable]);

  return value;
}

// Core weather state hooks
export const useCurrentLocation = () => {
  const currentLocation = useObservable(currentLocationAtom);
  
  return {
    currentLocation,
    setLocation,
  };
};

export const useUnit = () => {
  const unit = useObservable(unitAtom);
  
  const toggleUnit = useCallback(() => {
    unitAtom.set(unit === 'celsius' ? 'fahrenheit' : 'celsius');
  }, [unit]);
  
  return {
    unit,
    setUnit: unitAtom.set.bind(unitAtom),
    toggleUnit,
  };
};

export const useWeatherData = () => {
  const weatherData = useObservable(weatherDataAtom);
  
  return {
    weatherData,
    setWeatherData,
  };
};

export const useLoadingState = () => {
  const isLoading = useObservable(isLoadingAtom);
  
  return {
    isLoading,
    setLoading,
  };
};

export const useErrorState = () => {
  const error = useObservable(errorAtom);
  
  return {
    error,
    setError,
  };
};

export const useSearchQuery = () => {
  const searchQuery = useObservable(searchQueryAtom);
  
  return {
    searchQuery,
    setSearchQuery: searchQueryAtom.set.bind(searchQueryAtom),
  };
};

export const useSidebarState = () => {
  const sidebarOpen = useObservable(sidebarOpenAtom);
  
  return {
    sidebarOpen,
    setSidebarOpen: sidebarOpenAtom.set.bind(sidebarOpenAtom),
  };
};

// Computed state hooks
export const useCurrentWeather = () => {
  const [currentWeather, setCurrentWeather] = useState(currentWeatherSelector.get());
  
  useEffect(() => {
    const update = () => setCurrentWeather(currentWeatherSelector.get());
    
    // Subscribe to dependencies
    const unsubscribeWeather = weatherDataAtom.subscribe(update);
    
    return () => {
      unsubscribeWeather();
    };
  }, []);
  
  return currentWeather;
};

export const useCurrentTemperature = () => {
  const [currentTemperature, setCurrentTemperature] = useState(currentTemperatureSelector.get());
  
  useEffect(() => {
    const update = () => setCurrentTemperature(currentTemperatureSelector.get());
    
    // Subscribe to dependencies
    const unsubscribeWeather = weatherDataAtom.subscribe(update);
    const unsubscribeUnit = unitAtom.subscribe(update);
    
    return () => {
      unsubscribeWeather();
      unsubscribeUnit();
    };
  }, []);
  
  return currentTemperature;
};

export const useWeatherFetchStatus = () => {
  const [isFetched, setIsFetched] = useState(isCurrentWeatherFetchedSelector.get());
  const isLoading = useObservable(isLoadingAtom);
  const error = useObservable(errorAtom);
  
  useEffect(() => {
    const update = () => setIsFetched(isCurrentWeatherFetchedSelector.get());
    
    // Subscribe to dependencies
    const unsubscribeWeather = weatherDataAtom.subscribe(update);
    const unsubscribeLoading = isLoadingAtom.subscribe(update);
    
    return () => {
      unsubscribeWeather();
      unsubscribeLoading();
    };
  }, []);
  
  return {
    isFetched,
    isLoading,
    error,
    hasError: !!error,
  };
};

export const useMobileView = () => {
  const [mobileView, setMobileView] = useState(mobileViewSelector.get());
  
  useEffect(() => {
    const update = () => setMobileView(mobileViewSelector.get());
    
    // Subscribe to dependencies
    const unsubscribeMobile = isMobileAtom.subscribe(update);
    const unsubscribeSidebar = sidebarOpenAtom.subscribe(update);
    
    return () => {
      unsubscribeMobile();
      unsubscribeSidebar();
    };
  }, []);
  
  return mobileView;
};

// All-in-one weather state hook for easy migration
export const useWeatherStore = () => {
  const { currentLocation } = useCurrentLocation();
  const { unit, toggleUnit } = useUnit();
  const { weatherData } = useWeatherData();
  const { isLoading } = useLoadingState();
  const { error } = useErrorState();
  
  const currentWeather = useCurrentWeather();
  const currentTemperature = useCurrentTemperature();
  const fetchStatus = useWeatherFetchStatus();
  
  const setWeatherDataWithLoading = (data: any) => {
    setLoading(false);
    setWeatherData(data);
  };
  
  const setErrorWithLoading = (errorMsg: string | null) => {
    setLoading(false);
    setError(errorMsg);
  };
  
  const clearWeatherData = () => {
    weatherDataAtom.set(null);
    errorAtom.set(null);
  };
  
  return {
    // Basic state
    currentLocation,
    unit,
    weatherData,
    isLoading,
    error,
    
    // Actions
    setLocation,
    setUnit: unitAtom.set.bind(unitAtom),
    setWeatherData: setWeatherDataWithLoading,
    setLoading,
    setError: setErrorWithLoading,
    clearWeatherData,
    toggleUnit,
    
    // Computed
    currentWeather,
    currentTemperature,
    fetchStatus,
  };
};