import { Card } from '@shohojdhara/atomix';

interface WeatherMapProps {
  location: string;
  lat?: number;
  lon?: number;
  zoom?: number;
}

export function WeatherMap({ location, lat = 51.5074, lon = -0.1278, zoom = 10 }: WeatherMapProps) {
  // Using Windy.com's public embed as an enterprise-grade map solution
  const windyEmbedUrl = `https://embed.windy.com/embed2.html?lat=${lat}&lon=${lon}&detailLat=${lat}&detailLon=${lon}&width=650&height=450&zoom=${zoom}&level=surface&overlay=rain&product=ecmwf&menu=&message=true&marker=&calendar=now&pressure=&type=map&location=coordinates&detail=&metricWind=default&metricTemp=default&radarRange=-1`;

  return (
    <Card glass className="u-flex u-flex-column u-gap-3 u-p-4 u-w-100" as="section" aria-labelledby="weather-map-title">
      <h2 id="weather-map-title" className="u-fs-lg u-font-bold u-m-0 u-flex u-items-center u-gap-2">
        <span aria-hidden="true">🗺️</span> Weather Radar &amp; Maps
      </h2>
      <div className="u-rounded u-overflow-hidden" style={{ overflow: 'hidden', borderRadius: 'var(--atomix-radius-md, 0.5rem)' }}>
        <iframe
          title={`Weather map for ${location}`}
          width="100%"
          height="450"
          src={windyEmbedUrl}
          frameBorder="0"
          loading="lazy"
          allowFullScreen
        />
      </div>
      <div className="u-flex u-justify-between u-items-center u-px-2 u-pt-2">
        <div className="u-flex u-flex-column">
          <span className="u-fs-base u-font-bold u-text-primary">{location}</span>
          <span className="u-fs-xs u-opacity-60 u-font-mono u-mt-1">{lat.toFixed(4)}, {lon.toFixed(4)}</span>
        </div>
        <div className="u-flex u-gap-4 u-bg-surface-subtle u-p-2 u-px-4 u-rounded-pill">
          <span className="u-flex u-items-center u-gap-2 u-fs-xs u-font-bold">
            <span className="u-inline-block u-rounded-circle u-bg-primary" style={{ width: '10px', height: '10px' }} />
            Rain
          </span>
          <span className="u-flex u-items-center u-gap-2 u-fs-xs u-font-bold">
            <span className="u-inline-block u-rounded-circle u-bg-secondary" style={{ width: '10px', height: '10px' }} />
            Snow
          </span>
          <span className="u-flex u-items-center u-gap-2 u-fs-xs u-font-bold">
            <span className="u-inline-block u-rounded-circle u-bg-secondary-subtle" style={{ width: '10px', height: '10px' }} />
            Clouds
          </span>
        </div>
      </div>
    </Card>
  );
}
