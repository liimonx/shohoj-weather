import { Card, AreaChart, Icon } from '@shohojdhara/atomix';
import { ForecastItem } from '@components/molecules/ForecastItem';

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

interface ForecastPanelProps {
  forecasts: HourlyForecast[];
}

export function ForecastPanel({ forecasts }: ForecastPanelProps) {
  const displayedForecasts = forecasts.slice(0, 24);

  const chartData = displayedForecasts.map(f => ({
    label: f.time,
    value: f.temperature,
    metadata: { description: f.description }
  }));

  return (
    <Card glass className="u-flex u-flex-column u-gap-4 u-p-4 u-w-100" as="section" aria-labelledby="forecast-panel-title">
      <div className="u-flex u-items-center u-justify-between">
        <h2 id="forecast-panel-title" className="u-fs-lg u-font-bold u-m-0 u-flex u-items-center u-gap-2">
          <Icon name="Clock" size={24} className="u-text-primary" /> Hourly Forecast
        </h2>
      </div>

      <div className="u-w-100 u-mb-2" style={{ height: '200px' }}>
        <AreaChart 
          data={chartData}
          title="Temperature Trend (°C)"
          variant="primary"
          glass={true}
        />
      </div>

      <div
        className="u-flex u-gap-2 u-pb-2"
        role="list"
        aria-label="Hourly forecast for the next 24 hours"
        style={{ overflowX: 'auto', scrollbarWidth: 'thin' }}
      >
        {displayedForecasts.map((forecast, index) => (
          <ForecastItem key={forecast.datetime} forecast={forecast} isNow={index === 0} />
        ))}
      </div>
    </Card>
  );
}
