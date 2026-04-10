import { useEffect, useRef, useCallback, useState } from 'react';
import {
  RainSystem,
  SnowSystem,
  HailSystem,
  WindSystem,
  StarSystem,
  AtmosphericEffects,
  LightningEffect,
  FogEffect,
} from '@core/animations';

export type WeatherCondition = 'clear' | 'sunny' | 'cloudy' | 'partly-cloudy' | 'overcast' | 'rain' | 'drizzle' | 'heavy-rain' | 'thunderstorm' | 'snow' | 'sleet' | 'hail' | 'fog' | 'mist' | 'wind' | 'tornado' | 'hurricane';

interface UseWeatherAnimationOptions {
  condition: WeatherCondition;
  intensity?: number;
  enabled?: boolean;
}

export function useWeatherAnimation({
  condition,
  intensity = 1,
  enabled = true,
}: UseWeatherAnimationOptions) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const systemRef = useRef<RainSystem | SnowSystem | HailSystem | WindSystem | StarSystem | null>(null);
  const [isActive, setIsActive] = useState(false);

  const getAnimationSystem = useCallback(() => {
    if (!canvasRef.current) return null;

    const canvas = canvasRef.current;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    if (condition === 'rain' || condition === 'drizzle' || condition === 'heavy-rain') {
      const rain = new RainSystem({ intensity });
      rain.initialize(canvas);
      return rain;
    }

    if (condition === 'snow') {
      const snow = new SnowSystem({ intensity });
      snow.initialize(canvas);
      return snow;
    }

    if (condition === 'hail') {
      const hail = new HailSystem({ intensity });
      hail.initialize(canvas);
      return hail;
    }

    if (condition === 'wind') {
      const wind = new WindSystem({ intensity });
      wind.initialize(canvas);
      return wind;
    }

    if (condition === 'clear') {
      const stars = new StarSystem({ intensity });
      stars.initialize(canvas);
      return stars;
    }

    return null;
  }, [condition, intensity]);

  useEffect(() => {
    if (!enabled) {
      if (systemRef.current) {
        systemRef.current.stop();
        systemRef.current.destroy();
        systemRef.current = null;
      }
      setIsActive(false);
      return;
    }

    const system = getAnimationSystem();
    if (system) {
      systemRef.current = system;
      system.start();
      setIsActive(true);
    } else {
      setIsActive(false);
    }

    return () => {
      if (systemRef.current) {
        systemRef.current.stop();
        systemRef.current.destroy();
        systemRef.current = null;
      }
    };
  }, [enabled, getAnimationSystem]);

  return {
    canvasRef,
    isActive,
  };
}

interface UseAtmosphericEffectsOptions {
  effects: ('clouds' | 'fog' | 'lightning')[];
  enabled?: boolean;
}

type AtmosphericEffect = AtmosphericEffects | LightningEffect | FogEffect;

export function useAtmosphericEffects({
  effects,
  enabled = true,
}: UseAtmosphericEffectsOptions) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const effectsRef = useRef<Map<string, AtmosphericEffect>>(new Map());
  const [isActive, setIsActive] = useState(false);

  const initEffects = useCallback(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    effects.forEach((effect) => {
      if (effect === 'clouds') {
        const clouds = new AtmosphericEffects();
        clouds.initialize(canvas);
        effectsRef.current.set('clouds', clouds);
      } else if (effect === 'fog') {
        const fog = new FogEffect();
        fog.initialize(canvas);
        effectsRef.current.set('fog', fog);
      } else if (effect === 'lightning') {
        const lightning = new LightningEffect();
        lightning.initialize(canvas);
        effectsRef.current.set('lightning', lightning);
      }
    });
  }, [effects]);

  useEffect(() => {
    if (!enabled || effects.length === 0) {
      effectsRef.current.forEach((effect) => {
        effect.stop();
        effect.destroy();
      });
      effectsRef.current.clear();
      setIsActive(false);
      return;
    }

    initEffects();

    effectsRef.current.forEach((effect) => {
      effect.start();
    });

    setIsActive(true);

    return () => {
      effectsRef.current.forEach((effect) => {
        effect.stop();
        effect.destroy();
      });
      effectsRef.current.clear();
    };
  }, [enabled, effects, initEffects]);

  return {
    canvasRef,
    isActive,
  };
}

export function useReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return prefersReducedMotion;
}
