export { PerlinNoise } from './PerlinNoise';

export const easing = {
  easeInOutQuad(t: number): number {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  },
  
  easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  },
  
  easeInOutQuart(t: number): number {
    return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
  },
  
  easeOutBack(t: number): number {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
};

export const physics = {
  /**
   * Apply realistic acceleration with terminal velocity
   */
  accelerate(currentVelocity: number, acceleration: number, deltaTime: number, maxVelocity: number = Infinity): number {
    const newVelocity = currentVelocity + acceleration * (deltaTime / 16);
    return Math.min(Math.max(newVelocity, -maxVelocity), maxVelocity);
  },
  
  /**
   * Apply friction/damping to velocity
   */
  friction(currentVelocity: number, frictionCoefficient: number, deltaTime: number): number {
    return currentVelocity * Math.pow(frictionCoefficient, deltaTime / 16);
  },
  
  /**
   * Simulate drag force based on velocity
   */
  drag(currentVelocity: number, dragCoefficient: number, deltaTime: number): number {
    const dragForce = currentVelocity * currentVelocity * dragCoefficient * (deltaTime / 16);
    return currentVelocity > 0 
      ? Math.max(0, currentVelocity - dragForce)
      : Math.min(0, currentVelocity + dragForce);
  },
  
  /**
   * Calculate trajectory with gravity
   */
  trajectory(x: number, y: number, vx: number, vy: number, gravity: number, deltaTime: number): [number, number, number, number] {
    const timeFactor = deltaTime / 16;
    const newX = x + vx * timeFactor;
    const newY = y + vy * timeFactor;
    const newVX = vx;
    const newVY = vy + gravity * timeFactor;
    return [newX, newY, newVX, newVY];
  }
};

export const math = {
  clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  },
  
  lerp(start: number, end: number, t: number): number {
    return start + (end - start) * t;
  },
  
  smoothstep(edge0: number, edge1: number, x: number): number {
    const t = math.clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  },
  
  map(value: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
    return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
  },
  
  randomRange(min: number, max: number): number {
    return Math.random() * (max - min) + min;
  }
};