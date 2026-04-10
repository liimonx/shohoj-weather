interface WeatherLocation {
  name: string;
  region: string;
  country: string;
  coordinates: { lat: number; lon: number };
  timezone: string;
  localtime: string;
}

interface CurrentWeather {
  location: WeatherLocation;
  temperature: {
    current: number;
    feelsLike: number;
    high: number;
    low: number;
    unit: 'celsius' | 'fahrenheit';
  };
  condition: string;
  description: string;
  humidity: number;
  wind: {
    speed: number;
    direction: string;
    degrees: number;
    unit: string;
  };
  pressure: number;
  visibility: number;
  uvIndex: number;
  cloudCover: number;
  precipitation: {
    probability: number;
    amount: number;
    type: string;
  };
  sunrise: string;
  sunset: string;
  lastUpdated: string;
}

interface HourlyForecast {
  time: string;
  datetime: string;
  temperature: number;
  feelsLike: number;
  condition: string;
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

interface DailyForecast {
  date: string;
  dayName: string;
  temperature: {
    high: number;
    low: number;
    avg: number;
  };
  condition: string;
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

interface WeatherData {
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  alerts: unknown[];
  location: WeatherLocation;
}

// OpenWeatherMap API Types
interface OWMCurrentResponse {
  name: string;
  coord: { lat: number; lon: number };
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  weather: Array<{ id: number; main: string; description: string; icon: string }>;
  wind: { speed: number; deg: number };
  sys: { country: string; sunrise: number; sunset: number };
  visibility: number;
  clouds: { all: number };
  dt: number;
  timezone: number;
}

interface OWMForecastResponse {
  list: Array<{
    dt: number;
    main: {
      temp: number;
      feels_like: number;
      pressure: number;
      humidity: number;
    };
    weather: Array<{ id: number; main: string; description: string; icon: string }>;
    clouds: { all: number };
    wind: { speed: number; deg: number };
    pop: number; // Probability of precipitation
    dt_txt: string;
  }>;
  city: {
    name: string;
    coord: { lat: number; lon: number };
    country: string;
    timezone: number;
    sunrise: number;
    sunset: number;
  };
}

const API_KEY = import.meta.env.VITE_API_KEY;
const API_URL = import.meta.env.VITE_WEATHER_API_URL || 'https://api.openweathermap.org/data/2.5';
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA === 'true' || !API_KEY;

const mockLocations: Record<string, WeatherLocation> = {
  London: {
    name: 'London',
    region: 'England',
    country: 'United Kingdom',
    coordinates: { lat: 51.5074, lon: -0.1278 },
    timezone: 'Europe/London',
    localtime: new Date().toISOString(),
  },
  'New York': {
    name: 'New York',
    region: 'New York',
    country: 'United States',
    coordinates: { lat: 40.7128, lon: -74.006 },
    timezone: 'America/New_York',
    localtime: new Date().toISOString(),
  },
  Tokyo: {
    name: 'Tokyo',
    region: 'Tokyo',
    country: 'Japan',
    coordinates: { lat: 35.6762, lon: 139.6503 },
    timezone: 'Asia/Tokyo',
    localtime: new Date().toISOString(),
  },
  Sydney: {
    name: 'Sydney',
    region: 'New South Wales',
    country: 'Australia',
    coordinates: { lat: -33.8688, lon: 151.2093 },
    timezone: 'Australia/Sydney',
    localtime: new Date().toISOString(),
  },
  Dubai: {
    name: 'Dubai',
    region: 'Dubai',
    country: 'United Arab Emirates',
    coordinates: { lat: 25.2048, lon: 55.2708 },
    timezone: 'Asia/Dubai',
    localtime: new Date().toISOString(),
  },
};

const mockConditions: { condition: string; description: string; temp: number }[] = [
  { condition: 'sunny', description: 'Clear sky with bright sunshine', temp: 28 },
  { condition: 'partly-cloudy', description: 'Partly cloudy with occasional sun', temp: 24 },
  { condition: 'cloudy', description: 'Overcast clouds', temp: 20 },
  { condition: 'rain', description: 'Light rain expected', temp: 18 },
  { condition: 'thunderstorm', description: 'Thunderstorms in the area', temp: 16 },
  { condition: 'snow', description: 'Snowfall expected', temp: -2 },
];

function mapOWMConditionToWeatherCondition(id: number): string {
  if (id >= 200 && id < 300) return 'thunderstorm';
  if (id >= 300 && id < 400) return 'drizzle';
  if (id >= 500 && id < 600) return 'rain';
  if (id >= 600 && id < 700) return 'snow';
  if (id >= 700 && id < 800) return 'fog';
  if (id === 800) return 'sunny';
  if (id === 801) return 'partly-cloudy';
  if (id > 801) return 'cloudy';
  return 'clear';
}

function formatTime(timestamp: number, timezoneOffset: number): string {
  const date = new Date((timestamp + timezoneOffset) * 1000);
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function generateMockCurrentWeather(location: string): CurrentWeather {
  const loc = mockLocations[location] || mockLocations['London'];
  const conditionData = mockConditions[Math.floor(Math.random() * mockConditions.length)];
  const hour = new Date().getHours();
  const isNight = hour < 6 || hour > 20;

  return {
    location: loc,
    temperature: {
      current: conditionData.temp,
      feelsLike: conditionData.temp - 2,
      high: conditionData.temp + 5,
      low: conditionData.temp - 8,
      unit: 'celsius',
    },
    condition: isNight && conditionData.condition === 'sunny' ? 'clear' : conditionData.condition,
    description: conditionData.description,
    humidity: Math.floor(Math.random() * 40) + 40,
    wind: {
      speed: Math.floor(Math.random() * 30) + 5,
      direction: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.floor(Math.random() * 8)],
      degrees: Math.floor(Math.random() * 360),
      unit: 'kmh',
    },
    pressure: Math.floor(Math.random() * 30) + 990,
    visibility: Math.floor(Math.random() * 10) + 5,
    uvIndex: Math.floor(Math.random() * 11),
    cloudCover: Math.floor(Math.random() * 100),
    precipitation: {
      probability: Math.floor(Math.random() * 100),
      amount: Math.random() * 10,
      type: conditionData.condition.includes('rain') ? 'rain' : conditionData.condition.includes('snow') ? 'snow' : 'none',
    },
    sunrise: '06:30',
    sunset: '19:45',
    lastUpdated: new Date().toISOString(),
  };
}

function generateMockHourlyForecast(baseTemp: number): HourlyForecast[] {
  const forecasts: HourlyForecast[] = [];
  const now = new Date();

  for (let i = 0; i < 24; i++) {
    const time = new Date(now.getTime() + i * 60 * 60 * 1000);
    const hour = time.getHours();
    const tempVariation = Math.sin((hour - 6) * Math.PI / 12) * 5;
    const condition = mockConditions[Math.floor(Math.random() * mockConditions.length)];

    forecasts.push({
      time: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      datetime: time.toISOString(),
      temperature: Math.round(baseTemp + tempVariation),
      feelsLike: Math.round(baseTemp + tempVariation - 2),
      condition: condition.condition,
      description: condition.description,
      humidity: Math.floor(Math.random() * 40) + 40,
      wind: {
        speed: Math.floor(Math.random() * 20) + 5,
        direction: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.floor(Math.random() * 8)],
        degrees: Math.floor(Math.random() * 360),
      },
      precipitation: {
        probability: Math.floor(Math.random() * 100),
        amount: Math.random() * 5,
      },
      uvIndex: hour >= 6 && hour <= 18 ? Math.floor(Math.random() * 11) : 0,
      cloudCover: Math.floor(Math.random() * 100),
    });
  }

  return forecasts;
}

function generateMockDailyForecast(current: CurrentWeather): DailyForecast[] {
  const forecasts: DailyForecast[] = [];
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const condition = mockConditions[Math.floor(Math.random() * mockConditions.length)];
    const avgTemp = current.temperature.current + (Math.random() * 10 - 5);

    forecasts.push({
      date: date.toISOString().split('T')[0],
      dayName: i === 0 ? 'Today' : days[date.getDay()],
      temperature: {
        high: Math.round(avgTemp + 5),
        low: Math.round(avgTemp - 8),
        avg: Math.round(avgTemp),
      },
      condition: condition.condition,
      description: condition.description,
      precipitation: {
        probability: Math.floor(Math.random() * 100),
        total: Math.random() * 20,
      },
      sunrise: '06:30',
      sunset: '19:45',
      uvIndex: Math.floor(Math.random() * 11),
      humidity: Math.floor(Math.random() * 40) + 40,
      wind: {
        speed: Math.floor(Math.random() * 30) + 5,
        direction: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.floor(Math.random() * 8)],
      },
      hours: generateMockHourlyForecast(avgTemp),
    });
  }

  return forecasts;
}

export async function fetchWeatherData(location: string): Promise<WeatherData> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const locationKey = Object.keys(mockLocations).find(
      (key) => key.toLowerCase() === location.toLowerCase()
    ) || 'London';

    const current = generateMockCurrentWeather(locationKey);
    const hourly = generateMockHourlyForecast(current.temperature.current);
    const daily = generateMockDailyForecast(current);

    return {
      current,
      hourly,
      daily,
      alerts: [],
      location: current.location,
    };
  }

  // Real API implementation
  try {
    const [currentRes, forecastRes] = await Promise.all([
      fetch(`${API_URL}/weather?q=${location}&units=metric&appid=${API_KEY}`),
      fetch(`${API_URL}/forecast?q=${location}&units=metric&appid=${API_KEY}`)
    ]);

    if (!currentRes.ok || !forecastRes.ok) {
      throw new Error('Failed to fetch weather data from real API');
    }

    const currentData: OWMCurrentResponse = await currentRes.json();
    const forecastData: OWMForecastResponse = await forecastRes.json();

    const locationInfo: WeatherLocation = {
      name: currentData.name,
      region: '', // OWM doesn't provide region directly in this call
      country: currentData.sys.country,
      coordinates: currentData.coord,
      timezone: currentData.timezone.toString(),
      localtime: new Date(currentData.dt * 1000).toISOString(),
    };

    const current: CurrentWeather = {
      location: locationInfo,
      temperature: {
        current: currentData.main.temp,
        feelsLike: currentData.main.feels_like,
        high: currentData.main.temp_max,
        low: currentData.main.temp_min,
        unit: 'celsius',
      },
      condition: mapOWMConditionToWeatherCondition(currentData.weather[0].id),
      description: currentData.weather[0].description,
      humidity: currentData.main.humidity,
      wind: {
        speed: currentData.wind.speed,
        direction: currentData.wind.deg.toString(),
        degrees: currentData.wind.deg,
        unit: 'kmh',
      },
      pressure: currentData.main.pressure,
      visibility: currentData.visibility / 1000,
      uvIndex: 0, // UV Index requires a separate call in OWM
      cloudCover: currentData.clouds.all,
      precipitation: {
        probability: 0,
        amount: 0,
        type: 'none',
      },
      sunrise: formatTime(currentData.sys.sunrise, currentData.timezone),
      sunset: formatTime(currentData.sys.sunset, currentData.timezone),
      lastUpdated: new Date().toISOString(),
    };

    const hourly: HourlyForecast[] = forecastData.list.slice(0, 24).map(item => ({
      time: formatTime(item.dt, forecastData.city.timezone),
      datetime: new Date(item.dt * 1000).toISOString(),
      temperature: item.main.temp,
      feelsLike: item.main.feels_like,
      condition: mapOWMConditionToWeatherCondition(item.weather[0].id),
      description: item.weather[0].description,
      humidity: item.main.humidity,
      wind: {
        speed: item.wind.speed,
        direction: item.wind.deg.toString(),
        degrees: item.wind.deg,
      },
      precipitation: {
        probability: Math.round(item.pop * 100),
        amount: 0,
      },
      uvIndex: 0,
      cloudCover: item.clouds.all,
    }));

    // Simple daily grouping for mock-up
    const daily: DailyForecast[] = [];
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    for (let i = 0; i < 5; i++) {
      const dayData = forecastData.list[i * 8]; // Every 8th item is roughly 24h apart
      const date = new Date(dayData.dt * 1000);
      daily.push({
        date: date.toISOString().split('T')[0],
        dayName: i === 0 ? 'Today' : days[date.getDay()],
        temperature: {
          high: dayData.main.temp + 2,
          low: dayData.main.temp - 2,
          avg: dayData.main.temp,
        },
        condition: mapOWMConditionToWeatherCondition(dayData.weather[0].id),
        description: dayData.weather[0].description,
        precipitation: {
          probability: Math.round(dayData.pop * 100),
          total: 0,
        },
        sunrise: formatTime(forecastData.city.sunrise, forecastData.city.timezone),
        sunset: formatTime(forecastData.city.sunset, forecastData.city.timezone),
        uvIndex: 0,
        humidity: dayData.main.humidity,
        wind: {
          speed: dayData.wind.speed,
          direction: dayData.wind.deg.toString(),
        },
        hours: [], // Skipping full hourly for daily entries in this simple mapping
      });
    }

    return {
      current,
      hourly,
      daily,
      alerts: [],
      location: locationInfo,
    };
  } catch (error) {
    console.error('Error fetching real weather data:', error);
    throw error;
  }
}

export async function searchLocations(query: string): Promise<WeatherLocation[]> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 300));

    const results = Object.values(mockLocations).filter(
      (loc) =>
        loc.name.toLowerCase().includes(query.toLowerCase()) ||
        loc.country.toLowerCase().includes(query.toLowerCase())
    );

    return results;
  }

  // Real API implementation for location search (Geocoding API)
  try {
    const res = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`);
    if (!res.ok) throw new Error('Failed to fetch locations');
    
    const data: any[] = await res.json();
    return data.map(item => ({
      name: item.name,
      region: item.state || '',
      country: item.country,
      coordinates: { lat: item.lat, lon: item.lon },
      timezone: '',
      localtime: '',
    }));
  } catch (error) {
    console.error('Error searching locations:', error);
    return [];
  }
}
