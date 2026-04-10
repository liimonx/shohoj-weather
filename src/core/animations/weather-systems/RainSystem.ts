import { ParticleSystem, type ParticleConfig, type AnimationCallbacks } from '../ParticleSystem';

export class RainSystem extends ParticleSystem {
  private opacityVariation: number;
  private windVariation: number;
  private noiseOffset: number = 0;

  constructor(config: Partial<ParticleConfig> = {}, callbacks: AnimationCallbacks = {}) {
    const baseConfig: ParticleConfig = {
      count: config.intensity ? Math.floor(config.intensity * 150) : 150,
      minSize: 2,
      maxSize: 6,
      minSpeed: 8,
      maxSpeed: 15,
      minLife: 3000,
      maxLife: 5000,
      gravity: 0.5,
      wind: config.intensity ? config.intensity * 0.5 : 0.5,
      colors: ['#4cc9f0', '#4895ef', '#4361ee', '#3a0ca3'],
      ...config,
    };

    super(baseConfig, callbacks);
    this.opacityVariation = config.intensity ? 0.1 + config.intensity * 0.3 : 0.4;
    this.windVariation = config.intensity ? config.intensity * 0.3 : 0.3;
  }

  protected createParticle() {
    const id = ++this.particleIdCounter;
    const size = this.randomRange(this.config.minSize, this.config.maxSize);
    const speed = this.randomRange(this.config.minSpeed, this.config.maxSpeed);
    
    // Apply wind variations for natural movement
    const windNoise = (Math.sin(this.noiseOffset + id * 0.1) * this.windVariation);
    const baseWind = this.config.wind;
    
    // Organic start position with horizontal variation
    const startX = this.randomRange(-100, (this.canvas?.width || window.innerWidth) + 100);
    const startOffset = Math.sin(this.noiseOffset + id * 0.05) * 50;

    return {
      id,
      x: startX + startOffset,
      y: -size,
      vx: baseWind + windNoise,
      vy: speed,
      size,
      opacity: 1,
      rotation: 0,
      rotationSpeed: 0,
      life: 0,
      maxLife: this.randomRange(this.config.minLife, this.config.maxLife),
    };
  }

  protected update(deltaTime: number): void {
    this.noiseOffset += deltaTime * 0.001;
    
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];

      particle.life += deltaTime;
      
      // Apply organic wind variations with smoothing
      const windNoise = (Math.sin(this.noiseOffset + particle.id * 0.1) * this.windVariation);
      particle.vx = this.config.wind + windNoise;
      
      // Physics-based movement with acceleration
      const previousVelocity = particle.vy;
      particle.vy += this.config.gravity * (deltaTime / 16);
      
      // Smooth velocity transition using eased interpolation
      particle.x += particle.vx * (deltaTime / 16) * this.easeInOutCubic(particle.life / 1000);
      particle.y += (previousVelocity + particle.vy) * 0.5 * (deltaTime / 16);
      
      // Natural opacity variations
      particle.opacity = Math.max(0, 1 - particle.life / particle.maxLife) * 
                        (0.7 + Math.sin(this.noiseOffset + particle.id) * 0.3);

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
      this.drawRainDrop(particle);
    }
  }

  private drawRainDrop(particle: any): void {
    if (!this.ctx) return;

    this.ctx.save();
    this.ctx.globalAlpha = particle.opacity;

    // Create gradient for rain drop effect
    const gradient = this.ctx.createLinearGradient(
      particle.x, particle.y,
      particle.x + particle.vx * 0.5, particle.y + particle.vy * 0.3
    );
    
    const colorIndex = particle.id % this.config.colors.length;
    gradient.addColorStop(0, this.config.colors[colorIndex] + 'cc');
    gradient.addColorStop(1, this.config.colors[colorIndex] + '33');

    this.ctx.strokeStyle = gradient;
    this.ctx.lineWidth = particle.size * 0.3;
    this.ctx.lineCap = 'round';

    // Draw rain streak with direction based on velocity
    this.ctx.beginPath();
    this.ctx.moveTo(particle.x, particle.y);
    this.ctx.lineTo(
      particle.x + particle.vx * 0.8,
      particle.y + particle.vy * 0.6
    );
    this.ctx.stroke();

    // Add subtle glow for heavy rain
    if (particle.opacity > 0.7) {
      this.ctx.shadowColor = this.config.colors[colorIndex];
      this.ctx.shadowBlur = particle.size;
      this.ctx.stroke();
      this.ctx.shadowBlur = 0;
    }

    this.ctx.restore();
  }

  private easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
}