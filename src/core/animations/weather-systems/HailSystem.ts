import { ParticleSystem, type ParticleConfig, type AnimationCallbacks } from '../ParticleSystem';

export class HailSystem extends ParticleSystem {
  private turbulenceOffset: number = 0;
  private noiseOffset: number = 0;

  constructor(config: Partial<ParticleConfig> = {}, callbacks: AnimationCallbacks = {}) {
    const baseConfig: ParticleConfig = {
      count: config.intensity ? Math.floor(config.intensity * 100) : 100,
      minSize: 3,
      maxSize: 10,
      minSpeed: 6,
      maxSpeed: 12,
      minLife: 2000,
      maxLife: 4000,
      gravity: 0.7, // Strong gravity for hail
      wind: config.intensity ? config.intensity * 0.3 : 0.3,
      colors: ['#f1f3f4', '#dadce0', '#e8eaed', '#f8f9fa'],
      ...config,
    };

    super(baseConfig, callbacks);
  }

  protected createParticle() {
    const id = ++this.particleIdCounter;
    const size = this.randomRange(this.config.minSize, this.config.maxSize);
    const speed = this.randomRange(this.config.minSpeed, this.config.maxSpeed);
    
    // Strong initial velocity with random horizontal component
    const horizontalBias = (Math.random() - 0.5) * 1.5;
    
    return {
      id,
      x: this.randomRange(-50, (this.canvas?.width || window.innerWidth) + 50),
      y: -size,
      vx: this.config.wind + horizontalBias,
      vy: speed,
      size,
      opacity: 1,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.2,
      life: 0,
      maxLife: this.randomRange(this.config.minLife, this.config.maxLife),
      turbulencePhase: Math.random() * Math.PI * 2,
      wobbleFrequency: this.randomRange(1, 3),
    };
  }

  protected update(deltaTime: number): void {
    this.turbulenceOffset += deltaTime * 0.001;
    this.noiseOffset += deltaTime * 0.002;
    
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];

      particle.life += deltaTime;
      
      // Turbulent wind effects
      const turbulence = Math.sin(this.turbulenceOffset * 3 + particle.turbulencePhase) * 0.5;
      const noise = Math.sin(this.noiseOffset + particle.id * 0.1) * 0.3;
      
      particle.vx = this.config.wind + turbulence + noise;
      
      // Physics-based movement with strong gravity
      const timeFactor = deltaTime / 16;
      particle.x += particle.vx * timeFactor;
      particle.y += particle.vy * timeFactor;
      
      // Accelerate downward with increasing gravity effect
      particle.vy += this.config.gravity * timeFactor * (1 + particle.life * 0.0001);
      
      // Fast rotation with variation
      particle.rotation += particle.rotationSpeed * timeFactor * particle.size * 0.2;
      
      // Subtle wobble for falling effect
      const wobble = Math.sin(particle.life * 0.002 * particle.wobbleFrequency) * particle.size * 0.05;
      particle.x += wobble;
      
      // Sharp opacity falloff for fast disappearance
      const lifeOpacity = 1 - Math.pow(particle.life / particle.maxLife, 3);
      particle.opacity = Math.max(0, lifeOpacity);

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

    for (const particle of this.particles) {
      this.drawHailStone(particle);
    }
  }

  private drawHailStone(particle: any): void {
    if (!this.ctx) return;

    this.ctx.save();
    this.ctx.globalAlpha = particle.opacity;
    
    // Translation and rotation for falling effect
    this.ctx.translate(particle.x, particle.y);
    this.ctx.rotate(particle.rotation);

    const colorIndex = particle.id % this.config.colors.length;
    
    // Draw hail stone with gradient for depth
    const radius = particle.size * 0.5;
    
    const gradient = this.ctx.createRadialGradient(
      0, -radius * 0.3, 0,
      0, 0, radius
    );
    
    gradient.addColorStop(0, this.config.colors[colorIndex] + 'ff');
    gradient.addColorStop(0.7, this.config.colors[colorIndex] + 'aa');
    gradient.addColorStop(1, this.config.colors[colorIndex] + '77');

    // Main hail stone body
    this.ctx.beginPath();
    this.ctx.arc(0, 0, radius, 0, Math.PI * 2);
    this.ctx.fillStyle = gradient;
    this.ctx.fill();

    // Highlight for ice effect
    this.ctx.beginPath();
    this.ctx.arc(-radius * 0.3, -radius * 0.3, radius * 0.4, 0, Math.PI * 2);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.globalAlpha = particle.opacity * 0.7;
    this.ctx.fill();

    // Subtle shadow and glow for fast movement
    if (particle.vy > 8) {
      this.ctx.shadowColor = this.config.colors[colorIndex];
      this.ctx.shadowBlur = particle.size * 0.5;
      this.ctx.beginPath();
      this.ctx.arc(0, radius * 0.5, radius * 0.3, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
    }

    this.ctx.restore();
  }
}