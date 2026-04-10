import { Icon } from '@shohojdhara/atomix';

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

interface WeatherIconProps {
  condition: WeatherCondition;
  size?: 'small' | 'medium' | 'large';
  animated?: boolean;
}

const conditionIcons: Record<WeatherCondition, string> = {
  clear: 'Sun',
  sunny: 'Sun',
  cloudy: 'Clouds',
  'partly-cloudy': 'CloudSun',
  overcast: 'Cloud',
  rain: 'CloudRain',
  drizzle: 'CloudRain',
  'heavy-rain': 'CloudLightning',
  thunderstorm: 'CloudLightning',
  snow: 'Snowflake',
  sleet: 'CloudSnow',
  hail: 'CloudSnow',
  fog: 'CloudFog',
  mist: 'CloudFog',
  wind: 'Wind',
  tornado: 'Tornado',
  hurricane: 'Waves',
};

const sizeMap = {
  small: 20,
  medium: 32,
  large: 48,
};

export function WeatherIcon({ condition, size = 'medium' }: WeatherIconProps) {
  const iconName = conditionIcons[condition] || 'CloudSun';

  return <Icon name={iconName as any} size={sizeMap[size]} className="u-text-primary" />;
}
