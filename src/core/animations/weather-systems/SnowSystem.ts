import { ParticleSystem, type ParticleConfig, type AnimationCallbacks } from '../ParticleSystem';

export class SnowSystem extends ParticleSystem {
  private windNoiseOffset: number = 0;
  private turbulenceOffset: number = 0;

  constructor(config: Partial<ParticleConfig> = {}, callbacks: AnimationCallbacks = {}) {
    const baseConfig: ParticleConfig = {
      count: config.intensity ? Math.floor(config.intensity * 80) : 80,
      minSize: 2,
      maxSize: 8,
      minSpeed: 0.5,
      maxSpeed: 2.5,
      minLife: 8000,
      maxLife: 15000,
      gravity: 0.03, // Very light gravity for snow
      wind: config.intensity ? config.intensity * 0.2 : 0.2,
      colors: ['#ffffff', '#f8f9fa', '#e9ecef', '#dee2e6'],
      ...config,
    };

    super(baseConfig, callbacks);
  }

  protected createParticle() {
    const id = ++this.particleIdCounter;
    const size = this.randomRange(this.config.minSize, this.config.maxSize);
    const speed = this.randomRange(this.config.minSpeed, this.config.maxSpeed);
    
    // Organic start positions with varied horizontal spacing
    const startX = this.randomRange(-50, (this.canvas?.width || window.innerWidth) + 50);
    const startY = -size;
    
    // Unique oscillation patterns for each snowflake
    const oscillationFrequency = this.randomRange(0.5, 2);
    const oscillationAmplitude = this.randomRange(0.3, 1);

    return {
      id,
      x: startX,
      y: startY,
      vx: this.config.wind,
      vy: speed,
      size,
      opacity: 1,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.05,
      life: 0,
      maxLife: this.randomRange(this.config.minLife, this.config.maxLife),
      oscillationFrequency,
      oscillationAmplitude,
      turbulencePhase: Math.random() * Math.PI * 2,
    };
  }

  protected update(deltaTime: number): void {
    this.windNoiseOffset += deltaTime * 0.0005;
    this.turbulenceOffset += deltaTime * 0.001;
    
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];

      particle.life += deltaTime;
      
      // Complex wind simulation with multiple layers of noise
      const baseWind = this.config.wind;
      const windNoise1 = Math.sin(this.windNoiseOffset + particle.id * 0.05) * 0.4;
      const windNoise2 = Math.sin(this.windNoiseOffset * 2 + particle.id * 0.1) * 0.2;
      
      // Turbulent motion based on particle height
      const heightFactor = particle.y / ((this.canvas?.height || window.innerHeight) * 0.5);
      const turbulence = Math.sin(this.turbulenceOffset + particle.turbulencePhase) * heightFactor * 0.1;
      
      particle.vx = baseWind + windNoise1 + windNoise2 + turbulence;
      
      // Gentle horizontal oscillation for floating effect
      const horizontalDrift = Math.sin(
        particle.life * 0.001 * particle.oscillationFrequency * 2
      ) * particle.oscillationAmplitude * 0.3;
      
      // Physics-based movement with eased transitions
      const timeFactor = deltaTime / 16;
      particle.x += (particle.vx + horizontalDrift) * timeFactor;
      particle.y += particle.vy * timeFactor;
      particle.y += this.config.gravity * timeFactor * particle.size * 0.5; // Size affects fall speed
      
      // Natural rotation with variation
      particle.rotation += particle.rotationSpeed * timeFactor;
      
      // Organic opacity based on life and height
      const lifeFactor = 1 - particle.life / particle.maxLife;
      const heightOpacity = 1 - (particle.y / ((this.canvas?.height || window.innerHeight) * 0.8));
      particle.opacity = Math.max(0, Math.min(lifeFactor, heightOpacity)) * 
                        (0.8 + Math.sin(this.windNoiseOffset + particle.id * 0.1) * 0.2);

      this.callbacks.onParticleUpdate?.(particle, i);

      if (particle.life >= particle.maxLife || particle.y > (this.canvas?.height || window.innerHeight) + 100) {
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
      this.drawSnowflake(particle);
    }
  }

  private drawSnowflake(particle: any): void {
    if (!this.ctx) return;

    this.ctx.save();
    this.ctx.globalAlpha = particle.opacity;
    
    // Move to particle center and apply rotation
    this.ctx.translate(particle.x, particle.y);
    this.ctx.rotate(particle.rotation);

    // Create soft snowflake shape with multiple arms
    const radius = particle.size * 0.5;
    const arms = 6;
    
    const colorIndex = particle.id % this.config.colors.length;
    this.ctx.fillStyle = this.config.colors[colorIndex];
    
    // Draw snowflake arms
    for (let i = 0; i < arms; i++) {
      const angle = (i * Math.PI * 2) / arms;
      
      this.ctx.beginPath();
      
      // Main arm
      this.ctx.moveTo(0, 0);
      this.ctx.lineTo(Math.cos(angle) * radius * 0.6, Math.sin(angle) * radius * 0.6);
      
      // Side branches
      const branchAngle1 = angle + Math.PI / 6;
      const branchAngle2 = angle - Math.PI / 6;
      
      this.ctx.moveTo(Math.cos(angle) * radius * 0.3, Math.sin(angle) * radius * 0.3);
      this.ctx.lineTo(Math.cos(branchAngle1) * radius * 0.4, Math.sin(branchAngle1) * radius * 0.4);
      
      this.ctx.moveTo(Math.cos(angle) * radius * 0.3, Math.sin(angle) * radius * 0.3);
      this.ctx.lineTo(Math.cos(branchAngle2) * radius * 0.4, Math.sin(branchAngle2) * radius * 0.4);
      
      this.ctx.strokeStyle = this.config.colors[colorIndex];
      this.ctx.lineWidth = Math.max(1, particle.size * 0.15);
      this.ctx.lineCap = 'round';
      this.ctx.stroke();
    }
    
    // Central dot
    this.ctx.beginPath();
    this.ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
    this.ctx.fill();

    // Soft glow for larger snowflakes
    if (particle.size > 5) {
      this.ctx.shadowColor = this.config.colors[colorIndex];
      this.ctx.shadowBlur = particle.size * 0.8;
      this.ctx.stroke();
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
    }

    this.ctx.restore();
  }

  setWindVariation(variation: number): void {
    this.config.wind = variation;
  }
}