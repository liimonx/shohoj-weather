import { WeatherIcon } from '@components/atoms/WeatherIcon';
import { TemperatureDisplay } from '@components/atoms/TemperatureDisplay';
import { Icon, Tooltip } from '@shohojdhara/atomix';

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

  const windLabel = `Wind speed: ${forecast.wind.speed} km/h, direction: ${forecast.wind.direction}`;
  const humidityLabel = `Humidity: ${forecast.humidity}%`;

  return (
    <div 
      className={`u-flex u-flex-column u-items-center u-gap-3 u-p-3 u-rounded u-transition-all u-hover-translate-y-n1 u-cursor-pointer ${
        isNow 
          ? 'u-bg-primary-subtle u-border u-border-primary u-shadow-sm' 
          : 'u-bg-surface-subtle u-hover-bg-surface-accent u-border u-border-transparent u-hover-border-surface-border'
      }`}
      role="listitem"
      tabIndex={0}
      aria-label={`Forecast for ${timeLabel}: ${forecast.description}, ${Math.round(forecast.temperature)}°C. ${precipLabel}. ${windLabel}. ${humidityLabel}`}
      style={{ minWidth: '100px' }}
    >
      <div className="u-flex u-flex-column u-items-center u-gap-1">
        <span className={`u-fs-sm ${isNow ? 'u-font-bold u-text-primary' : 'u-opacity-60'}`} aria-hidden="true">
          {timeLabel}
        </span>
        <div className="u-relative">
          <WeatherIcon 
            condition={forecast.condition as any} 
            size="medium" 
          />
          {forecast.precipitation.probability > 0 && (
            <span 
              className="u-absolute u-bottom-n1 u-right-n2 u-fs-3xs u-bg-info u-text-white u-px-1 u-rounded-pill u-font-bold" 
              aria-hidden="true"
            >
              {forecast.precipitation.probability}%
            </span>
          )}
        </div>
      </div>

      <div className="u-flex u-flex-column u-items-center u-gap-1">
        <TemperatureDisplay value={forecast.temperature} size="medium" showUnit={false} />
        <span className="u-fs-3xs u-opacity-50 u-font-medium" aria-hidden="true">
          Feels {Math.round(forecast.feelsLike)}°
        </span>
      </div>

      <div className="u-flex u-flex-column u-items-center u-gap-2 u-mt-1 u-border-t u-pt-2 u-border-surface-border u-w-100">
        <Tooltip content={windLabel}>
          <div className="u-flex u-items-center u-gap-1 u-fs-3xs u-opacity-70" aria-hidden="true">
            <Icon name="Wind" size={12} className="u-text-secondary" />
            <span>{Math.round(forecast.wind.speed)}</span>
          </div>
        </Tooltip>
        
        <Tooltip content={humidityLabel}>
          <div className="u-flex u-items-center u-gap-1 u-fs-3xs u-opacity-70" aria-hidden="true">
            <Icon name="Drop" size={12} className="u-text-info" />
            <span>{forecast.humidity}%</span>
          </div>
        </Tooltip>
      </div>
    </div>
  );
}
