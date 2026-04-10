import { ParticleSystem, Particle, ParticleConfig } from './ParticleSystem';

export interface WeatherParticleConfig extends Partial<ParticleConfig> {
  intensity?: number;
}

export class RainSystem extends ParticleSystem {
  constructor(config: WeatherParticleConfig = {}) {
    super(
      {
        count: config.intensity ?? 200,
        minSize: 1,
        maxSize: 3,
        minSpeed: 8,
        maxSpeed: 15,
        minLife: 800,
        maxLife: 1500,
        gravity: 0.3,
        wind: 0,
        colors: ['#4cc9f0', '#4895ef', '#219ebc'],
        ...config,
      },
      {}
    );
  }

  protected createParticle(): Particle {
    const id = ++this.particleIdCounter;
    const size = this.randomRange(this.config.minSize, this.config.maxSize);
    const speed = this.randomRange(this.config.minSpeed, this.config.maxSpeed);

    return {
      id,
      x: Math.random() * (this.canvas?.width || window.innerWidth),
      y: -size,
      vx: this.config.wind,
      vy: speed,
      size,
      opacity: this.randomRange(0.3, 0.8),
      rotation: 0,
      rotationSpeed: 0,
      life: 0,
      maxLife: this.randomRange(this.config.minLife, this.config.maxLife),
    };
  }

  protected render(): void {
    if (!this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const particle of this.particles) {
      if (!this.ctx) continue;

      this.ctx.beginPath();
      this.ctx.strokeStyle = `rgba(76, 201, 240, ${particle.opacity})`;
      this.ctx.lineWidth = particle.size;
      this.ctx.lineCap = 'round';
      this.ctx.moveTo(particle.x, particle.y);
      this.ctx.lineTo(particle.x + particle.vx * 2, particle.y + particle.vy * 2);
      this.ctx.stroke();
    }
  }
}

export class SnowSystem extends ParticleSystem {
  constructor(config: WeatherParticleConfig = {}) {
    super(
      {
        count: config.intensity ?? 150,
        minSize: 2,
        maxSize: 6,
        minSpeed: 0.5,
        maxSpeed: 2,
        minLife: 3000,
        maxLife: 8000,
        gravity: 0.02,
        wind: 0,
        colors: ['#ffffff', '#e0fbfc', '#caf0f8'],
        ...config,
      },
      {}
    );
  }

  protected createParticle(): Particle {
    const id = ++this.particleIdCounter;
    const size = this.randomRange(this.config.minSize, this.config.maxSize);
    const speed = this.randomRange(this.config.minSpeed, this.config.maxSpeed);

    return {
      id,
      x: Math.random() * (this.canvas?.width || window.innerWidth),
      y: -size,
      vx: this.config.wind,
      vy: speed,
      size,
      opacity: this.randomRange(0.6, 1),
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.05,
      life: 0,
      maxLife: this.randomRange(this.config.minLife, this.config.maxLife),
    };
  }

  protected render(): void {
    if (!this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const particle of this.particles) {
      if (!this.ctx) continue;

      this.ctx.save();
      this.ctx.translate(particle.x, particle.y);
      this.ctx.rotate(particle.rotation);
      this.ctx.beginPath();
      this.ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity})`;
      this.ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }
  }
}

export class HailSystem extends ParticleSystem {
  constructor(config: WeatherParticleConfig = {}) {
    super(
      {
        count: config.intensity ?? 80,
        minSize: 4,
        maxSize: 10,
        minSpeed: 10,
        maxSpeed: 20,
        minLife: 1500,
        maxLife: 3000,
        gravity: 0.5,
        wind: 0,
        colors: ['#caf0f8', '#90e0ef', '#00b4d8'],
        ...config,
      },
      {}
    );
  }

  protected render(): void {
    if (!this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const particle of this.particles) {
      if (!this.ctx) continue;

      this.ctx.beginPath();
      this.ctx.fillStyle = `rgba(202, 240, 248, ${particle.opacity})`;
      this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.beginPath();
      this.ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity * 0.5})`;
      this.ctx.arc(particle.x - particle.size * 0.3, particle.y - particle.size * 0.3, particle.size * 0.3, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }
}

export class WindSystem extends ParticleSystem {
  private dustParticles: Particle[] = [];

  constructor(config: WeatherParticleConfig = {}) {
    super(
      {
        count: config.intensity ?? 60,
        minSize: 1,
        maxSize: 3,
        minSpeed: 5,
        maxSpeed: 12,
        minLife: 1000,
        maxLife: 2000,
        gravity: 0,
        wind: 3,
        colors: ['#8d99ae', '#ced4da', '#adb5bd'],
        ...config,
      },
      {}
    );
  }

  protected createParticle(): Particle {
    const id = ++this.particleIdCounter;
    const size = this.randomRange(this.config.minSize, this.config.maxSize);
    const speed = this.randomRange(this.config.minSpeed, this.config.maxSpeed);

    return {
      id,
      x: -size,
      y: Math.random() * (this.canvas?.height || window.innerHeight),
      vx: speed + this.config.wind,
      vy: (Math.random() - 0.5) * 2,
      size,
      opacity: this.randomRange(0.2, 0.5),
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.2,
      life: 0,
      maxLife: this.randomRange(this.config.minLife, this.config.maxLife),
    };
  }

  protected render(): void {
    if (!this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const particle of this.particles) {
      if (!this.ctx) continue;

      this.ctx.save();
      this.ctx.translate(particle.x, particle.y);
      this.ctx.rotate(particle.rotation);
      this.ctx.fillStyle = `rgba(141, 153, 174, ${particle.opacity})`;
      this.ctx.fillRect(-particle.size, -particle.size / 4, particle.size * 2, particle.size / 2);
      this.ctx.restore();
    }
  }
}

export class StarSystem extends ParticleSystem {
  constructor(config: WeatherParticleConfig = {}) {
    super(
      {
        count: config.intensity ?? 200,
        minSize: 1,
        maxSize: 3,
        minSpeed: 0,
        maxSpeed: 0,
        minLife: 1000,
        maxLife: 5000,
        gravity: 0,
        wind: 0,
        colors: ['#ffffff', '#f0f0f0', '#e0e0e0'],
        ...config,
      },
      {}
    );
  }

  protected createParticle(): Particle {
    const id = ++this.particleIdCounter;
    const size = this.randomRange(this.config.minSize, this.config.maxSize);

    return {
      id,
      x: Math.random() * (this.canvas?.width || window.innerWidth),
      y: Math.random() * (this.canvas?.height || window.innerHeight),
      vx: 0,
      vy: 0,
      size,
      opacity: this.randomRange(0.3, 1),
      rotation: 0,
      rotationSpeed: 0,
      life: 0,
      maxLife: this.randomRange(this.config.minLife, this.config.maxLife),
    };
  }

  protected update(deltaTime: number): void {
    super.update(deltaTime);

    for (const particle of this.particles) {
      const twinkle = Math.sin(Date.now() * 0.003 + particle.id) * 0.3 + 0.7;
      particle.opacity = twinkle * Math.max(0, 1 - particle.life / particle.maxLife);
    }
  }

  protected render(): void {
    if (!this.ctx || !this.canvas) return;

    for (const particle of this.particles) {
      if (!this.ctx) continue;

      this.ctx.beginPath();
      this.ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity})`;
      this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      this.ctx.fill();

      if (particle.size > 1.5) {
        this.ctx.beginPath();
        this.ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity * 0.5})`;
        this.ctx.arc(particle.x, particle.y, particle.size * 1.5, 0, Math.PI * 2);
        this.ctx.fill();
      }
    }
  }
}
