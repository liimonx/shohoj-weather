export { ParticleSystem } from './ParticleSystem';
export type { Particle, ParticleConfig, AnimationCallbacks } from './ParticleSystem';

export {
  RainSystem,
  SnowSystem,
  HailSystem,
  WindSystem,
  StarSystem,
} from './weather-systems';
export type { WeatherParticleConfig } from './WeatherParticles';

export {
  AtmosphericEffects,
  LightningEffect,
  FogEffect,
} from './AtmosphericEffects';

export {
  TransitionController,
  animateTemperatureChange,
  createWeatherIconAnimation,
} from './TransitionController';
