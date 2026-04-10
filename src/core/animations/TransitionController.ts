import gsap from 'gsap';

export class TransitionController {
  private element: HTMLElement | null = null;
  private timeline: gsap.core.Timeline | null = null;

  setElement(element: HTMLElement): void {
    this.element = element;
  }

  fadeIn(duration: number = 0.5): Promise<void> {
    return new Promise((resolve) => {
      if (!this.element) {
        resolve();
        return;
      }

      this.timeline = gsap.timeline({ onComplete: resolve });
      this.timeline.fromTo(
        this.element,
        { opacity: 0 },
        { opacity: 1, duration, ease: 'power2.inOut' }
      );
    });
  }

  fadeOut(duration: number = 0.5): Promise<void> {
    return new Promise((resolve) => {
      if (!this.element) {
        resolve();
        return;
      }

      this.timeline = gsap.timeline({ onComplete: resolve });
      this.timeline.to(this.element, {
        opacity: 0,
        duration,
        ease: 'power2.inOut',
      });
    });
  }

  slideIn(direction: 'left' | 'right' | 'up' | 'down' = 'up', duration: number = 0.5): Promise<void> {
    return new Promise((resolve) => {
      if (!this.element) {
        resolve();
        return;
      }

      const startValues: gsap.TweenVars = { opacity: 0 };
      const endValues: gsap.TweenVars = { opacity: 1, duration, ease: 'power2.out' };

      switch (direction) {
        case 'left':
          startValues.x = -50;
          endValues.x = 0;
          break;
        case 'right':
          startValues.x = 50;
          endValues.x = 0;
          break;
        case 'up':
          startValues.y = 50;
          endValues.y = 0;
          break;
        case 'down':
          startValues.y = -50;
          endValues.y = 0;
          break;
      }

      this.timeline = gsap.timeline({ onComplete: resolve });
      this.timeline.fromTo(this.element, startValues, endValues);
    });
  }

  slideOut(direction: 'left' | 'right' | 'up' | 'down' = 'down', duration: number = 0.5): Promise<void> {
    return new Promise((resolve) => {
      if (!this.element) {
        resolve();
        return;
      }

      const endValues: gsap.TweenVars = { opacity: 0, duration, ease: 'power2.in' };

      switch (direction) {
        case 'left':
          endValues.x = -50;
          break;
        case 'right':
          endValues.x = 50;
          break;
        case 'up':
          endValues.y = -50;
          break;
        case 'down':
          endValues.y = 50;
          break;
      }

      this.timeline = gsap.timeline({ onComplete: resolve });
      this.timeline.to(this.element, endValues);
    });
  }

  scaleIn(duration: number = 0.5): Promise<void> {
    return new Promise((resolve) => {
      if (!this.element) {
        resolve();
        return;
      }

      this.timeline = gsap.timeline({ onComplete: resolve });
      this.timeline.fromTo(
        this.element,
        { scale: 0.8, opacity: 0 },
        { scale: 1, opacity: 1, duration, ease: 'back.out(1.7)' }
      );
    });
  }

  scaleOut(duration: number = 0.5): Promise<void> {
    return new Promise((resolve) => {
      if (!this.element) {
        resolve();
        return;
      }

      this.timeline = gsap.timeline({ onComplete: resolve });
      this.timeline.to(this.element, {
        scale: 0.8,
        opacity: 0,
        duration,
        ease: 'power2.in',
      });
    });
  }

  weatherTransition(fromCondition: string, toCondition: string): Promise<void> {
    return new Promise((resolve) => {
      if (!this.element) {
        resolve();
        return;
      }

      this.timeline = gsap.timeline({ onComplete: resolve });

      this.timeline.to(this.element, {
        opacity: 0,
        duration: 0.3,
        ease: 'power2.in',
        onComplete: () => {
          if (this.element) {
            gsap.to(this.element, {
              opacity: 1,
              duration: 0.5,
              ease: 'power2.out',
            });
          }
        },
      });

      this.timeline.to(this.element, { duration: 0.2 });
    });
  }

  pulse(density: 'low' | 'medium' | 'high' = 'medium'): Promise<void> {
    return new Promise((resolve) => {
      if (!this.element) {
        resolve();
        return;
      }

      const scale = density === 'low' ? 1.05 : density === 'medium' ? 1.1 : 1.2;

      this.timeline = gsap.timeline({ onComplete: resolve });
      this.timeline.to(this.element, {
        scale,
        duration: 0.1,
        ease: 'power2.out',
      });
      this.timeline.to(this.element, {
        scale: 1,
        duration: 0.3,
        ease: 'elastic.out(1, 0.5)',
      });
    });
  }

  shimmer(duration: number = 1): Promise<void> {
    return new Promise((resolve) => {
      if (!this.element) {
        resolve();
        return;
      }

      gsap.fromTo(
        this.element,
        { backgroundPosition: '-200% 0' },
        {
          backgroundPosition: '200% 0',
          duration,
          ease: 'none',
          onComplete: resolve,
        }
      );
    });
  }

  stop(): void {
    if (this.timeline) {
      this.timeline.kill();
      this.timeline = null;
    }
  }

  destroy(): void {
    this.stop();
    this.element = null;
  }
}

export function animateTemperatureChange(
  element: HTMLElement,
  fromValue: number,
  toValue: number,
  duration: number = 0.5
): Promise<void> {
  return new Promise((resolve) => {
    const obj = { value: fromValue };

    gsap.to(obj, {
      value: toValue,
      duration,
      ease: 'power2.out',
      onUpdate: () => {
        element.textContent = `${Math.round(obj.value)}°`;
      },
      onComplete: resolve,
    });
  });
}

export function createWeatherIconAnimation(
  element: HTMLElement,
  condition: string
): gsap.core.Tween | null {
  switch (condition) {
    case 'rain':
    case 'drizzle':
    case 'heavy-rain':
      return gsap.to(element, {
        rotation: '+=5',
        duration: 0.1,
        repeat: -1,
        yoyo: true,
        ease: 'none',
      });

    case 'thunderstorm':
      return gsap.to(element, {
        scale: 1.1,
        duration: 0.2,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut',
      });

    case 'snow':
    case 'sleet':
    case 'hail':
      return gsap.to(element, {
        y: '+=3',
        duration: 0.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

    default:
      return gsap.to(element, {
        rotation: '+=2',
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
  }
}
