import { Card, Icon } from '@shohojdhara/atomix';
import { WeatherIcon, TemperatureDisplay } from '@components/atoms';

interface CurrentWeather {
  location: { name: string; region: string; country: string; coordinates: { lat: number; lon: number }; timezone: string; localtime: string };
  temperature: { current: number; feelsLike: number; high: number; low: number; unit: 'celsius' | 'fahrenheit' };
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
}

interface WeatherCardProps {
  weather: CurrentWeather;
  detailed?: boolean;
}

function DetailRow({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="u-flex u-items-center u-gap-2 u-bg-dark u-rounded u-p-3">
      <Icon name={icon} size={18} className="u-text-primary" />
      <span className="u-fs-sm">{label}</span>
      <span className="u-fs-sm u-font-bold u-ms-auto">{value}</span>
    </div>
  );
}

export function WeatherCard({ weather, detailed = false }: WeatherCardProps) {
  return (
    <Card glass className="u-flex u-flex-column u-gap-4 u-p-4 u-w-100">
      <div className="u-flex u-items-center u-gap-4">
        <WeatherIcon condition={weather.condition as any} size="large" animated />
        <div className="u-flex u-flex-column">
          <TemperatureDisplay value={weather.temperature.current} size="hero" />
          <h2 className="u-fs-lg u-font-bold u-m-0">{weather.description}</h2>
          <p className="u-fs-sm u-opacity-50 u-m-0">
            Feels like <TemperatureDisplay value={weather.temperature.feelsLike} size="small" showUnit />
          </p>
        </div>
      </div>

      <div className="u-grid u-gap-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <DetailRow icon="Drop" label="Humidity" value={`${weather.humidity}%`} />
        <DetailRow icon="Wind" label="Wind" value={`${weather.wind.speed} ${weather.wind.unit}`} />
        <DetailRow icon="Sun" label="UV Index" value={String(weather.uvIndex)} />
        <DetailRow icon="Eye" label="Visibility" value={`${weather.visibility} km`} />
      </div>

      {detailed && (
        <div className="u-grid u-gap-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <DetailRow icon="Thermometer" label="High/Low" value={`${Math.round(weather.temperature.high)}° / ${Math.round(weather.temperature.low)}°`} />
          <DetailRow icon="Gauge" label="Pressure" value={`${weather.pressure} hPa`} />
          <DetailRow icon="Cloud" label="Cloud Cover" value={`${weather.cloudCover}%`} />
          <DetailRow icon="CloudRain" label="Precipitation" value={`${weather.precipitation.probability}%`} />
        </div>
      )}

      <div className="u-flex u-justify-between u-w-100 u-border-solid u-border-0 u-border-t u-border-secondary-subtle u-pt-3">
        <div className="u-flex u-items-center u-gap-2">
          <Icon name="SunDim" size={20} className="u-text-primary" />
          <span className="u-fs-sm">Sunrise:</span>
          <span className="u-fs-sm u-font-bold">{weather.sunrise}</span>
        </div>
        <div className="u-flex u-items-center u-gap-2">
          <Icon name="SunDim" size={20} className="u-text-primary" />
          <span className="u-fs-sm">Sunset:</span>
          <span className="u-fs-sm u-font-bold">{weather.sunset}</span>
        </div>
      </div>
    </Card>
  );
}
