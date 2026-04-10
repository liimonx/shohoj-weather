import { Card, Icon, Button, Badge } from '@shohojdhara/atomix';
import { WeatherIcon, TemperatureDisplay } from '@components/atoms';
import type { WeatherCondition } from '@components/atoms/WeatherIcon';

interface WeatherData {
  current: {
    location: {
      name: string;
      region: string;
      country: string;
      coordinates: { lat: number; lon: number };
      timezone: string;
      localtime: string;
    };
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
    wind: { speed: number; direction: string; degrees: number; unit: string };
    pressure: number;
    visibility: number;
    uvIndex: number;
    cloudCover: number;
    precipitation: { probability: number; amount: number; type: string };
    sunrise: string;
    sunset: string;
    lastUpdated: string;
  };
}

interface CurrentConditionsProps {
  weather: WeatherData;
}

export function CurrentConditions({ weather }: CurrentConditionsProps) {
  return (
    <Card
      glass={true}
      className="u-flex u-flex-column u-gap-4 u-p-4 u-w-100"
      aria-labelledby="current-conditions-title"
    >
      <div className="u-flex u-items-center u-justify-between u-w-100">
        <div className="u-flex u-items-center u-gap-2">
          <h2 id="current-conditions-title" className="u-fs-base u-font-bold u-m-0">
            Current Conditions
          </h2>
          <Button
            variant="ghost"
            size="sm"
            className="u-p-1 u-h-auto hover:u-rotate-180"
            style={{ transition: 'transform 0.5s' }}
            onClick={() => window.location.reload()} // Simplified refresh for demo
            aria-label="Refresh weather data"
          >
            <Icon name="ArrowsClockwise" size={16} />
          </Button>
        </div>
        <Badge variant="success" size="sm" label="Live" className="u-flex u-items-center u-gap-1">
          <span className="u-rounded-circle u-bg-white" style={{ width: '4px', height: '4px' }} />
          Live
        </Badge>
      </div>

      <div className="u-flex u-items-center u-justify-between u-gap-4 u-w-100">
        <div className="u-flex u-items-center u-gap-3">
          <WeatherIcon condition={weather.current.condition as WeatherCondition} size="large" />
          <div className="u-flex u-flex-column">
            <TemperatureDisplay value={weather.current.temperature.current} size="large" />
            <p className="u-fs-sm u-text-secondary-subtle u-m-0">{weather.current.description}</p>
          </div>
        </div>
        <p
          className="u-fs-sm u-font-bold u-opacity-50"
          aria-label={`Feels like ${Math.round(weather.current.temperature.feelsLike)} degrees Celsius`}
        >
          Feels like{' '}
          <TemperatureDisplay value={weather.current.temperature.feelsLike} size="small" />
        </p>
      </div>

      <div
        className="u-grid u-gap-3 u-w-100 u-grid-cols-2"
        role="list"
        aria-label="Detailed weather conditions"
      >
        <Card glass hoverable className="u-flex u-items-center u-gap-3 u-p-4 u-bg-surface-subtle u-border-none" role="region">
          <Icon name="Drop" size={24} className="u-text-primary" />
          <div className="u-flex u-flex-column">
            <span className="u-fs-xs u-opacity-70" id="label-humidity">Humidity</span>
            <span className="u-fs-base u-font-bold" aria-labelledby="label-humidity">{weather.current.humidity}%</span>
          </div>
        </Card>
        <Card glass hoverable className="u-flex u-items-center u-gap-3 u-p-4 u-bg-surface-subtle u-border-none" role="region">
          <Icon name="Wind" size={24} className="u-text-primary" />
          <div className="u-flex u-flex-column">
            <span className="u-fs-xs u-opacity-70" id="label-wind">Wind</span>
            <span className="u-fs-base u-font-bold" aria-labelledby="label-wind">{weather.current.wind.speed} {weather.current.wind.unit}</span>
          </div>
        </Card>
        <Card glass hoverable className="u-flex u-items-center u-gap-3 u-p-4 u-bg-surface-subtle u-border-none" role="region">
          <Icon name="Sun" size={24} className="u-text-primary" />
          <div className="u-flex u-flex-column">
            <span className="u-fs-xs u-opacity-70" id="label-uv">UV Index</span>
            <span className="u-fs-base u-font-bold" aria-labelledby="label-uv">{weather.current.uvIndex}</span>
          </div>
        </Card>
        <Card glass hoverable className="u-flex u-items-center u-gap-3 u-p-4 u-bg-surface-subtle u-border-none" role="region">
          <Icon name="Eye" size={24} className="u-text-primary" />
          <div className="u-flex u-flex-column">
            <span className="u-fs-xs u-opacity-70" id="label-visibility">Visibility</span>
            <span className="u-fs-base u-font-bold" aria-labelledby="label-visibility">{weather.current.visibility} km</span>
          </div>
        </Card>
      </div>

      <div
        className="u-flex u-justify-between u-w-100 u-border-solid u-border-0 u-border-t u-border-secondary-subtle u-pt-3 u-mt-2"
        role="list"
        aria-label="Sunrise and Sunset times"
      >
        <div className="u-flex u-items-center u-gap-2" role="listitem">
          <Icon name="SunDim" size={20} className="u-text-primary" />
          <span className="u-fs-sm" id="label-sunrise">
            Sunrise:
          </span>
          <span className="u-fs-sm u-font-bold" aria-labelledby="label-sunrise">
            {weather.current.sunrise}
          </span>
        </div>
        <div className="u-flex u-items-center u-gap-2" role="listitem">
          <Icon name="SunDim" size={20} className="u-text-primary" />
          <span className="u-fs-sm" id="label-sunset">
            Sunset:
          </span>
          <span className="u-fs-sm u-font-bold" aria-labelledby="label-sunset">
            {weather.current.sunset}
          </span>
        </div>
      </div>
    </Card>
  );
}
