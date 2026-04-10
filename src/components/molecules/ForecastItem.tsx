import { WeatherIcon } from '@components/atoms/WeatherIcon';
import { TemperatureDisplay } from '@components/atoms/TemperatureDisplay';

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

interface ForecastItemProps {
  forecast: HourlyForecast;
  isNow?: boolean;
}

export function ForecastItem({ forecast, isNow = false }: ForecastItemProps) {
  const timeLabel = isNow ? 'Now' : forecast.time;
  const precipLabel = forecast.precipitation.probability > 0 
    ? `Precipitation probability: ${forecast.precipitation.probability}%` 
    : 'No precipitation expected';

  return (
    <div 
      className={`u-flex u-flex-column u-items-center u-gap-2 u-p-3 u-rounded ${isNow ? 'u-bg-primary-subtle u-border u-border-primary' : 'u-bg-surface-subtle'}`}
      role="listitem"
      aria-label={`Forecast for ${timeLabel}: ${forecast.description}, ${Math.round(forecast.temperature)}°C. ${precipLabel}`}
    >
      <span className={`u-fs-sm ${isNow ? 'u-font-bold u-text-primary' : 'u-opacity-50'}`} aria-hidden="true">
        {timeLabel}
      </span>
      <WeatherIcon 
        condition={forecast.condition as any} 
        size="small" 
        animated={false} 
      />
      <span className="u-fs-xs u-text-primary" aria-hidden="true">
        {forecast.precipitation.probability > 0 ? `${forecast.precipitation.probability}%` : '-'}
      </span>
      <TemperatureDisplay value={forecast.temperature} size="small" showUnit={false} />
    </div>
  );
}
