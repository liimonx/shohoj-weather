import { useWeatherAnimation, useAtmosphericEffects, useReducedMotion } from '@hooks/useWeatherAnimation';

interface WeatherAnimationProps {
  condition: 'clear' | 'sunny' | 'cloudy' | 'partly-cloudy' | 'overcast' | 'rain' | 'drizzle' | 'heavy-rain' | 'thunderstorm' | 'snow' | 'sleet' | 'hail' | 'fog' | 'mist' | 'wind' | 'tornado' | 'hurricane';
  showParticles?: boolean;
  showAtmosphere?: boolean;
}

export function WeatherAnimation({
  condition,
  showParticles = true,
  showAtmosphere = true,
}: WeatherAnimationProps) {
  const prefersReducedMotion = useReducedMotion();

  const particleConditions = ['rain', 'drizzle', 'heavy-rain', 'snow', 'sleet', 'hail', 'wind', 'clear'] as const;
  const showParticleEffect = showParticles && !prefersReducedMotion && particleConditions.includes(condition as typeof particleConditions[number]);

  const atmosphereConditions: ('clouds' | 'fog' | 'lightning')[] = [];
  if (['cloudy', 'partly-cloudy', 'overcast'].includes(condition)) {
    atmosphereConditions.push('clouds');
  }
  if (['fog', 'mist'].includes(condition)) {
    atmosphereConditions.push('fog');
  }
  if (condition === 'thunderstorm') {
    atmosphereConditions.push('lightning');
  }
  if (['partly-cloudy', 'overcast'].includes(condition)) {
    atmosphereConditions.push('clouds');
  }

  const showAtmosphereEffect = showAtmosphere && !prefersReducedMotion && atmosphereConditions.length > 0;

  const { canvasRef: particleCanvasRef, isActive: particleActive } = useWeatherAnimation({
    condition,
    intensity: 1,
    enabled: showParticleEffect,
  });

  const { canvasRef: atmosphereCanvasRef, isActive: atmosphereActive } = useAtmosphericEffects({
    effects: showAtmosphereEffect ? atmosphereConditions : [],
    enabled: showAtmosphereEffect,
  });

  if (!showParticleEffect && !showAtmosphereEffect) {
    return null;
  }

  // WeatherAnimation requires fixed positioning and canvas rendering —
  // inline styles are necessary here for runtime-calculated canvas dimensions.
  return (
    <div
      className="u-fixed u-z-0"
      style={{ top: 0, left: 0, width: '100%', height: '100vh', pointerEvents: 'none', overflow: 'hidden' }}
    >
      {showParticleEffect && (
        <canvas
          ref={particleCanvasRef}
          className="u-absolute u-z-1"
          style={{
            top: 0, left: 0, width: '100%', height: '100vh',
            opacity: particleActive ? 1 : 0,
            transition: 'opacity 0.5s ease',
          }}
          aria-hidden="true"
        />
      )}
      {showAtmosphereEffect && (
        <canvas
          ref={atmosphereCanvasRef}
          className="u-absolute u-z-2"
          style={{
            top: 0, left: 0, width: '100%', height: '100vh',
            opacity: atmosphereActive ? 1 : 0,
            transition: 'opacity 0.5s ease',
          }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
