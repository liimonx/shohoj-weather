import { Card, AreaChart, Icon, Badge } from '@shohojdhara/atomix';
import { ForecastItem } from '@components/molecules/ForecastItem';
import { Loader } from '@components/atoms/Loader';
import { useInView } from '@hooks/useInView';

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
  isLoading?: boolean;
}

function LazyForecastItem({ forecast, isNow }: { forecast: HourlyForecast; isNow: boolean }) {
  const [ref, isInView] = useInView({ rootMargin: '100px' });

  return (
    <div ref={ref} style={{ scrollSnapAlign: 'start', minWidth: '100px', minHeight: '180px' }}>
      {isInView ? (
        <ForecastItem forecast={forecast} isNow={isNow} />
      ) : (
        <div className="u-flex u-items-center u-justify-center u-h-100 u-bg-surface-subtle u-rounded u-opacity-30">
          <Icon name="CircleNotch" size={20} className="u-animate-spin" />
        </div>
      )}
    </div>
  );
}

export function ForecastPanel({ forecasts, isLoading = false }: ForecastPanelProps) {
  if (isLoading) {
    return (
      <Card glass className="u-flex u-items-center u-justify-center u-p-6 u-w-100" style={{ height: '400px' }}>
        <Loader label="Loading hourly forecast..." size="lg" />
      </Card>
    );
  }

  if (!forecasts || forecasts.length === 0) {
    return (
      <Card glass className="u-flex u-items-center u-justify-center u-p-6 u-w-100" style={{ height: '400px' }}>
        <div className="u-flex u-flex-column u-items-center u-gap-3 u-opacity-50">
          <Icon name="Cloud" size={48} />
          <p className="u-fs-base u-font-medium">No forecast data available</p>
        </div>
      </Card>
    );
  }

  const displayedForecasts = forecasts.slice(0, 24);

  const chartData = displayedForecasts.map(f => ({
    label: f.time,
    value: f.temperature,
    metadata: { description: f.description }
  }));

  return (
    <Card glass className="u-flex u-flex-column u-gap-4 u-p-4 u-w-100" aria-labelledby="forecast-panel-title">
      <div className="u-flex u-items-center u-justify-between">
        <div className="u-flex u-items-center u-gap-2">
          <h2 id="forecast-panel-title" className="u-fs-lg u-font-bold u-m-0 u-flex u-items-center u-gap-2">
            <Icon name="Clock" size={24} className="u-text-primary" /> Hourly Forecast
          </h2>
          <Badge variant="primary" size="sm" label="Next 24h" className="u-ms-2" />
        </div>
      </div>

      <div className="u-w-100 u-mb-2" >
        <AreaChart 
          data={chartData}
          title="Temperature Trend (°C)"
          variant="primary"
        />
      </div>

      <div
        className="u-flex u-gap-3 u-pb-3 u-hide-scrollbar"
        role="list"
        aria-label="Hourly forecast for the next 24 hours"
        style={{ 
          overflowX: 'auto', 
          scrollSnapType: 'x proximity',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}
      >
        {displayedForecasts.map((forecast, index) => (
          <LazyForecastItem key={forecast.datetime} forecast={forecast} isNow={index === 0} />
        ))}
      </div>
      
      <style>{`
        .u-hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </Card>
  );
}
