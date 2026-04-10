export type WeatherCondition =
  | 'clear'
  | 'sunny'
  | 'cloudy'
  | 'partly-cloudy'
  | 'overcast'
  | 'rain'
  | 'drizzle'
  | 'heavy-rain'
  | 'thunderstorm'
  | 'snow'
  | 'sleet'
  | 'hail'
  | 'fog'
  | 'mist'
  | 'wind'
  | 'tornado'
  | 'hurricane';

export type TemperatureUnit = 'celsius' | 'fahrenheit';

export type WindSpeedUnit = 'kmh' | 'mph' | 'ms' | 'knots';

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface WeatherLocation {
  name: string;
  region: string;
  country: string;
  coordinates: Coordinates;
  timezone: string;
  localtime: string;
}

export interface CurrentWeather {
  location: WeatherLocation;
  temperature: {
    current: number;
    feelsLike: number;
    high: number;
    low: number;
    unit: TemperatureUnit;
  };
  condition: WeatherCondition;
  description: string;
  humidity: number;
  wind: {
    speed: number;
    direction: string;
    degrees: number;
    unit: WindSpeedUnit;
  };
  pressure: number;
  visibility: number;
  uvIndex: number;
  cloudCover: number;
  precipitation: {
    probability: number;
    amount: number;
    type: 'rain' | 'snow' | 'sleet' | 'none';
  };
  sunrise: string;
  sunset: string;
  lastUpdated: string;
}

export interface HourlyForecast {
  time: string;
  datetime: string;
  temperature: number;
  feelsLike: number;
  condition: WeatherCondition;
  description: string;
  humidity: number;
  wind: {
    speed: number;
    direction: string;
    degrees: number;
  };
  precipitation: {
    probability: number;
    amount: number;
  };
  uvIndex: number;
  cloudCover: number;
}

export interface DailyForecast {
  date: string;
  dayName: string;
  temperature: {
    high: number;
    low: number;
    avg: number;
  };
  condition: WeatherCondition;
  description: string;
  precipitation: {
    probability: number;
    total: number;
  };
  sunrise: string;
  sunset: string;
  uvIndex: number;
  humidity: number;
  wind: {
    speed: number;
    direction: string;
  };
  hours: HourlyForecast[];
}

export interface WeatherAlert {
  id: string;
  event: string;
  headline: string;
  description: string;
  severity: 'minor' | 'moderate' | 'severe' | 'extreme';
  urgency: 'expected' | 'future' | 'past';
  areas: string[];
  effective: string;
  expires: string;
  source: string;
}

export interface WeatherData {
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  alerts: WeatherAlert[];
  location: WeatherLocation;
}

export interface AIInsight {
  id: string;
  type: 'recommendation' | 'alert' | 'forecast' | 'health' | 'activity';
  title: string;
  description: string;
  confidence: number;
  action?: {
    label: string;
    url?: string;
    handler?: () => void;
  };
  metadata?: Record<string, unknown>;
}

export interface WeatherState {
  currentLocation: string;
  weatherData: WeatherData | null;
  isLoading: boolean;
  error: string | null;
  lastFetched: string | null;
}

export interface WeatherActions {
  setLocation: (location: string) => void;
  setWeatherData: (data: WeatherData) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearWeatherData: () => void;
}

export interface WeatherStore extends WeatherState, WeatherActions {}
