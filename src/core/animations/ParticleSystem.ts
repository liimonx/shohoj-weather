export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
  life: number;
  maxLife: number;
}

export interface ParticleConfig {
  count: number;
  minSize: number;
  maxSize: number;
  minSpeed: number;
  maxSpeed: number;
  minLife: number;
  maxLife: number;
  gravity: number;
  wind: number;
  colors: string[];
}

export interface AnimationCallbacks {
  onParticleCreate?: (particle: Particle) => void;
  onParticleUpdate?: (particle: Particle, index: number) => void;
  onParticleDestroy?: (particle: Particle) => void;
}

export class ParticleSystem {
  protected particles: Particle[] = [];
  protected canvas: HTMLCanvasElement | null = null;
  protected ctx: CanvasRenderingContext2D | null = null;
  protected config: ParticleConfig;
  protected callbacks: AnimationCallbacks;
  protected animationId: number | null = null;
  protected isRunning: boolean = false;
  protected lastTime: number = 0;
  protected particleIdCounter: number = 0;

  constructor(config: Partial<ParticleConfig> = {}, callbacks: AnimationCallbacks = {}) {
    this.config = {
      count: 200,
      minSize: 2,
      maxSize: 8,
      minSpeed: 1,
      maxSpeed: 5,
      minLife: 1000,
      maxLife: 3000,
      gravity: 0.1,
      wind: 0,
      colors: ['#4cc9f0', '#4895ef', '#4361ee'],
      ...config,
    };
    this.callbacks = callbacks;
  }

  protected createParticle(): Particle {
    const id = ++this.particleIdCounter;
    const size = this.randomRange(this.config.minSize, this.config.maxSize);
    const speed = this.randomRange(this.config.minSpeed, this.config.maxSpeed);
    const angle = Math.random() * Math.PI * 2;

    return {
      id,
      x: Math.random() * (this.canvas?.width || window.innerWidth),
      y: -size,
      vx: Math.cos(angle) * speed + this.config.wind,
      vy: Math.sin(angle) * speed,
      size,
      opacity: 1,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.1,
      life: 0,
      maxLife: this.randomRange(this.config.minLife, this.config.maxLife),
    };
  }

  protected randomRange(min: number, max: number): number {
    return Math.random() * (max - min) + min;
  }

  initialize(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.loop();
  }

  stop(): void {
    this.isRunning = false;
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  protected loop(): void {
    if (!this.isRunning) return;

    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.render();

    this.animationId = requestAnimationFrame(() => this.loop());
  }

  protected update(deltaTime: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];

      particle.life += deltaTime;
      particle.x += particle.vx * (deltaTime / 16);
      particle.y += particle.vy * (deltaTime / 16);
      particle.vy += this.config.gravity * (deltaTime / 16);
      particle.x += this.config.wind * (deltaTime / 16);
      particle.rotation += particle.rotationSpeed * (deltaTime / 16);
      particle.opacity = Math.max(0, 1 - particle.life / particle.maxLife);

      this.callbacks.onParticleUpdate?.(particle, i);

      if (particle.life >= particle.maxLife || particle.y > (this.canvas?.height || window.innerHeight) + 50) {
        this.particles.splice(i, 1);
        this.callbacks.onParticleDestroy?.(particle);
      }
    }

    while (this.particles.length < this.config.count) {
      const particle = this.createParticle();
      this.particles.push(particle);
      this.callbacks.onParticleCreate?.(particle);
    }
  }

  protected render(): void {
    if (!this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  getParticles(): Particle[] {
    return this.particles;
  }

  setWind(wind: number): void {
    this.config.wind = wind;
  }

  setGravity(gravity: number): void {
    this.config.gravity = gravity;
  }

  setParticleCount(count: number): void {
    this.config.count = count;
  }

  destroy(): void {
    this.stop();
    this.particles = [];
    this.canvas = null;
    this.ctx = null;
  }
}
