import { ParticleSystem, type ParticleConfig, type AnimationCallbacks } from '../ParticleSystem';

export class WindSystem extends ParticleSystem {
  private turbulenceOffset: number = 0;
  private gustFrequency: number = 0;

  constructor(config: Partial<ParticleConfig> = {}, callbacks: AnimationCallbacks = {}) {
    const baseConfig: ParticleConfig = {
      count: config.intensity ? Math.floor(config.intensity * 60) : 60,
      minSize: 1,
      maxSize: 4,
      minSpeed: 6,
      maxSpeed: 12,
      minLife: 4000,
      maxLife: 7000,
      gravity: 0.1,
      wind: config.intensity ? config.intensity * 0.8 : 0.8,
      colors: ['#adb5bd', '#6c757d', '#495057', '#343a40'],
      ...config,
    };

    super(baseConfig, callbacks);
    this.gustFrequency = config.intensity ? 1 + config.intensity * 2 : 3;
  }

  protected createParticle() {
    const id = ++this.particleIdCounter;
    const size = this.randomRange(this.config.minSize, this.config.maxSize);
    const speed = this.randomRange(this.config.minSpeed, this.config.maxSpeed);
    
    // Variable start heights for depth effect
    const startY = this.randomRange(-50, (this.canvas?.height || window.innerHeight) * 0.5);
    
    // Gust-based velocity variations
    const gustPhase = (id / this.config.count) * Math.PI * 2;
    
    return {
      id,
      x: -size,
      y: startY,
      vx: speed,
      vy: 0,
      size,
      opacity: 1,
      rotation: Math.random() * Math.PI * 0.2 - Math.PI * 0.1,
      rotationSpeed: (Math.random() - 0.5) * 0.02,
      life: 0,
      maxLife: this.randomRange(this.config.minLife, this.config.maxLife),
      gustPhase,
      turbulencePattern: this.randomRange(0.5, 2),
    };
  }

  protected update(deltaTime: number): void {
    this.turbulenceOffset += deltaTime * 0.001;
    
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];

      particle.life += deltaTime;
      
      // Complex wind gust simulation
      const baseSpeed = this.config.minSpeed + (this.config.maxSpeed - this.config.minSpeed) * 
                       (particle.y / ((this.canvas?.height || window.innerHeight) * 0.5));
      
      const gustStrength = Math.sin(this.turbulenceOffset * this.gustFrequency + particle.gustPhase) * 2;
      const turbulence = Math.sin(this.turbulenceOffset * 4 + particle.id * particle.turbulencePattern) * 0.5;
      
      particle.vx = (baseSpeed + gustStrength + turbulence) * this.config.wind;
      
      // Subtle vertical movement for swirling effect
      const swirl = Math.sin(particle.life * 0.001 + particle.id * 0.1) * 0.2;
      particle.vy = swirl;
      
      // Physics-based movement with acceleration/deceleration
      const timeFactor = deltaTime / 16;
      particle.x += particle.vx * timeFactor;
      particle.y += particle.vy * timeFactor;
      
      // Natural rotation influenced by wind speed
      particle.rotation += particle.rotationSpeed * timeFactor * (1 + particle.vx * 0.05);
      
      // Opacity based on height and life - higher particles are more visible
      const heightOpacity = 0.3 + (particle.y / ((this.canvas?.height || window.innerHeight) * 0.5)) * 0.7;
      const lifeOpacity = 1 - particle.life / particle.maxLife;
      particle.opacity = Math.max(0, Math.min(heightOpacity, lifeOpacity));

      this.callbacks.onParticleUpdate?.(particle, i);

      if (particle.life >= particle.maxLife || 
          particle.x > (this.canvas?.width || window.innerWidth) + 100) {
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
      this.drawWindParticle(particle);
    }
  }

  private drawWindParticle(particle: any): void {
    if (!this.ctx) return;

    this.ctx.save();
    this.ctx.globalAlpha = particle.opacity;
    
    // Translate to particle position
    this.ctx.translate(particle.x, particle.y);
    this.ctx.rotate(particle.rotation);

    // Create gradient for wind streak effect
    const gradient = this.ctx.createLinearGradient(
      -particle.size * 2, 0,
      particle.size * 2, 0
    );
    
    const colorIndex = particle.id % this.config.colors.length;
    gradient.addColorStop(0, this.config.colors[colorIndex] + '00');
    gradient.addColorStop(0.3, this.config.colors[colorIndex] + 'aa');
    gradient.addColorStop(0.7, this.config.colors[colorIndex] + 'aa');
    gradient.addColorStop(1, this.config.colors[colorIndex] + '00');

    // Draw wind streak
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(
      -particle.size * 2,
      -particle.size * 0.3,
      particle.size * 4,
      particle.size * 0.6
    );

    // Add trail effect
    this.ctx.beginPath();
    this.ctx.moveTo(-particle.size * 1.5, -particle.size * 0.1);
    this.ctx.lineTo(-particle.size * 0.5, particle.size * 0.1);
    this.ctx.lineTo(-particle.size * 1.5, particle.size * 0.1);
    this.ctx.closePath();
    this.ctx.fillStyle = this.config.colors[colorIndex];
    this.ctx.fill();

    this.ctx.restore();
  }

  setGustFrequency(frequency: number): void {
    this.gustFrequency = frequency;
  }
}