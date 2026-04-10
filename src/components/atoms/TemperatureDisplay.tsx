import { useWeatherStore } from '@core/store/weatherStore';

interface TemperatureDisplayProps {
  value: number;
  unit?: 'celsius' | 'fahrenheit';
  size?: 'small' | 'medium' | 'large' | 'hero';
  showUnit?: boolean;
}

const sizeClasses: Record<string, string> = {
  small: 'u-fs-sm',
  medium: 'u-fs-base',
  large: 'u-fs-lg',
  hero: 'u-fs-2xl',
};

export function TemperatureDisplay({
  value,
  unit: propUnit,
  size = 'medium',
  showUnit = true,
}: TemperatureDisplayProps) {
  const globalUnit = useWeatherStore((state) => state.unit);
  const unit = propUnit || globalUnit;
  
  const unitSymbol = unit === 'celsius' ? '°C' : '°F';
  
  // Convert if needed (assuming incoming value is always Celsius from our API)
  const convertedValue = unit === 'fahrenheit' ? (value * 9/5) + 32 : value;
  const displayValue = Math.round(convertedValue);

  return (
    <span
      className={`u-inline-block u-font-bold ${sizeClasses[size]}`}
      aria-label={`Temperature: ${displayValue}${unitSymbol}`}
    >
      <span>{displayValue}</span>
      {showUnit && <span className="u-fs-sm u-opacity-75 u-ms-1">{unitSymbol}</span>}
    </span>
  );
}

