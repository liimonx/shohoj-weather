import { ParticleSystem, type ParticleConfig, type AnimationCallbacks } from '../ParticleSystem';

export class StarSystem extends ParticleSystem {
  private twinkleOffset: number = 0;
  private galaxyNoiseOffset: number = 0;

  constructor(config: Partial<ParticleConfig> = {}, callbacks: AnimationCallbacks = {}) {
    const baseConfig: ParticleConfig = {
      count: config.intensity ? Math.floor(config.intensity * 50) : 50,
      minSize: 1,
      maxSize: 3,
      minSpeed: 0.05,
      maxSpeed: 0.15,
      minLife: 10000,
      maxLife: 30000,
      gravity: -0.01, // Negative gravity for floating effect
      wind: 0.02, // Very subtle drift
      colors: ['#ffffff', '#f8f9fa', '#e9ecef', '#dee2e6', '#ced4da'],
      ...config,
    };

    super(baseConfig, callbacks);
  }

  protected createParticle() {
    const id = ++this.particleIdCounter;
    const size = this.randomRange(this.config.minSize, this.config.maxSize);
    const speed = this.randomRange(this.config.minSpeed, this.config.maxSpeed);
    
    // Organic star positioning with clusters
    const clusterX = Math.floor(Math.random() * 5) * 200 - 100;
    const clusterY = Math.floor(Math.random() * 2) * 100;
    
    return {
      id,
      x: this.randomRange(0, this.canvas?.width || window.innerWidth) + clusterX,
      y: this.randomRange(0, (this.canvas?.height || window.innerHeight) * 0.6) + clusterY,
      vx: (Math.random() - 0.5) * speed,
      vy: (Math.random() - 0.5) * speed,
      size,
      opacity: this.randomRange(0.3, 0.8),
      rotation: 0,
      rotationSpeed: 0,
      life: 0,
      maxLife: this.randomRange(this.config.minLife, this.config.maxLife),
      twinkleFrequency: this.randomRange(1, 5),
      twinklePhase: Math.random() * Math.PI * 2,
      driftPattern: this.randomRange(0.2, 1),
    };
  }

  protected update(deltaTime: number): void {
    this.twinkleOffset += deltaTime * 0.0005;
    this.galaxyNoiseOffset += deltaTime * 0.0003;
    
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];

      particle.life += deltaTime;
      
      // Gentle floating drift with galaxy flow pattern
      const driftNoise = Math.sin(this.galaxyNoiseOffset + particle.id * particle.driftPattern) * 0.01;
      
      particle.vx = this.config.wind + driftNoise;
      particle.vy = this.config.gravity + driftNoise;
      
      // Subtle, slow movement
      const timeFactor = deltaTime / 16;
      particle.x += particle.vx * timeFactor * 0.5;
      particle.y += particle.vy * timeFactor * 0.5;
      
      // Natural twinkling effect
      const twinkle = Math.sin(
        this.twinkleOffset * particle.twinkleFrequency + particle.twinklePhase
      ) * 0.3 + 0.7;
      
      const baseOpacity = 1 - particle.life / particle.maxLife;
      particle.opacity = Math.max(0, baseOpacity) * (0.5 + twinkle * 0.5);
      
      // Boundary wrapping for infinite space effect
      const canvasWidth = this.canvas?.width || window.innerWidth;
      const canvasHeight = this.canvas?.height || window.innerHeight;
      
      if (particle.x < -50) particle.x = canvasWidth + 50;
      if (particle.x > canvasWidth + 50) particle.x = -50;
      if (particle.y < -50) particle.y = canvasHeight * 0.6 + 50;
      if (particle.y > canvasHeight * 0.6 + 50) particle.y = -50;

      this.callbacks.onParticleUpdate?.(particle, i);

      if (particle.life >= particle.maxLife) {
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

    // Dark background gradient for night sky
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, '#000814');
    gradient.addColorStop(1, '#001d3d');
    
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    for (const particle of this.particles) {
      this.drawStar(particle);
    }
  }

  private drawStar(particle: any): void {
    if (!this.ctx) return;

    this.ctx.save();
    this.ctx.globalAlpha = particle.opacity;

    const colorIndex = particle.id % this.config.colors.length;
    const radius = particle.size * 0.5;
    
    // Create star glow
    const glow = this.ctx.createRadialGradient(
      particle.x, particle.y, 0,
      particle.x, particle.y, radius * 2
    );
    
    glow.addColorStop(0, this.config.colors[colorIndex] + 'ff');
    glow.addColorStop(0.5, this.config.colors[colorIndex] + '77');
    glow.addColorStop(1, this.config.colors[colorIndex] + '00');

    // Draw star glow
    this.ctx.fillStyle = glow;
    this.ctx.beginPath();
    this.ctx.arc(particle.x, particle.y, radius * 2, 0, Math.PI * 2);
    this.ctx.fill();

    // Bright star center
    this.ctx.fillStyle = this.config.colors[colorIndex];
    this.ctx.beginPath();
    this.ctx.arc(particle.x, particle.y, radius, 0, Math.PI * 2);
    this.ctx.fill();

    // Twinkling effect with rays for brighter stars
    if (particle.opacity > 0.6 && particle.size > 1.5) {
      this.ctx.save();
      this.ctx.globalAlpha = particle.opacity * 0.3 * Math.sin(this.twinkleOffset * 8);
      
      // Draw star rays
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        this.ctx.beginPath();
        this.ctx.moveTo(particle.x, particle.y);
        this.ctx.lineTo(
          particle.x + Math.cos(angle) * radius * 3,
          particle.y + Math.sin(angle) * radius * 3
        );
        this.ctx.lineWidth = 1;
        this.ctx.strokeStyle = this.config.colors[colorIndex];
        this.ctx.stroke();
      }
      
      this.ctx.restore();
    }

    this.ctx.restore();
  }
}