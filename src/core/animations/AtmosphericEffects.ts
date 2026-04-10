import { PerlinNoise } from './utils/PerlinNoise';
import { easing, physics, math } from './utils';

export interface CloudConfig {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  baseSpeed: number;
  opacity: number;
  layers: number;
  velocity: { x: number; y: number };
  acceleration: number;
  phaseOffset: number;
  depth: number;
  windInfluence: number;
  turbulencePhase: number;
  lastUpdateTime: number;
}

export class AtmosphericEffects {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private clouds: CloudConfig[] = [];
  private animationId: number | null = null;
  private isRunning: boolean = false;
  private perlin: PerlinNoise;
  private timeOffset: number = 0;
  private windStrength: number = 0.5;
  private cloudIdCounter: number = 0;

  constructor() {
    this.perlin = new PerlinNoise(Math.random() * 1000);
  }

  initialize(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.createClouds();
  }

  private createClouds(): void {
    this.clouds = [];
    const width = this.canvas?.width || window.innerWidth;
    const cloudCount = Math.max(3, Math.floor(width / 180));

    for (let i = 0; i < cloudCount; i++) {
      const depth = math.randomRange(0.5, 1.5); // Depth for parallax effect
      const phaseOffset = math.randomRange(0, Math.PI * 2);
      
      this.clouds.push({
        id: ++this.cloudIdCounter,
        x: math.randomRange(-100, width + 100),
        y: math.randomRange(20, 120),
        width: math.randomRange(80, 250) * depth,
        height: math.randomRange(30, 70) * depth,
        speed: math.randomRange(0.08, 0.25) * depth,
        baseSpeed: 0,
        opacity: math.randomRange(0.15, 0.4) * depth,
        layers: Math.floor(math.randomRange(2, 4)),
        velocity: { x: 0, y: 0 },
        acceleration: depth * 0.005,
        phaseOffset,
        depth,
        windInfluence: math.randomRange(0.8, 1.2),
        turbulencePhase: math.randomRange(0, Math.PI * 2),
        lastUpdateTime: 0
      });
      
      // Initialize base speeds
      this.clouds[this.clouds.length - 1].baseSpeed = this.clouds[this.clouds.length - 1].speed;
    }
  }

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.loop();
  }

  stop(): void {
    this.isRunning = false;
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  private loop(): void {
    if (!this.isRunning) return;
    this.update();
    this.render();
    this.animationId = requestAnimationFrame(() => this.loop());
  }

  private update(): void {
    if (!this.canvas) return;
    
    const width = this.canvas.width;
    const height = this.canvas.height;
    const currentTime = performance.now();
    const deltaTime = this.timeOffset ? currentTime - this.timeOffset : 16;
    this.timeOffset = currentTime;

    // Update wind patterns using Perlin noise
    const windNoise = this.perlin.noise(currentTime * 0.0001, 0) * 2 - 1;
    const targetWindStrength = 0.3 + windNoise * 0.2;
    this.windStrength = easing.easeInOutCubic(
      math.lerp(this.windStrength, targetWindStrength, deltaTime * 0.002)
    );

    for (const cloud of this.clouds) {
      // Calculate time since last update
      const cloudDeltaTime = cloud.lastUpdateTime ? currentTime - cloud.lastUpdateTime : deltaTime;
      cloud.lastUpdateTime = currentTime;

      // Organic speed variation using multiple noise layers
      const timeOffset = currentTime * 0.001;
      const speedNoise1 = this.perlin.noise(timeOffset * 0.5 + cloud.id * 0.1, 0) * 0.4;
      const speedNoise2 = this.perlin.noise(timeOffset + cloud.id * 0.05, cloud.turbulencePhase) * 0.2;
      
      const targetSpeed = cloud.baseSpeed * this.windStrength * cloud.windInfluence;
      cloud.speed = easing.easeInOutQuad(
        math.lerp(cloud.speed, targetSpeed + speedNoise1 + speedNoise2, cloudDeltaTime * 0.001)
      );

      // Apply acceleration physics
      cloud.velocity.x = physics.accelerate(
        cloud.velocity.x, 
        cloud.acceleration, 
        cloudDeltaTime, 
        cloud.speed * 2
      );

      // Apply friction
      cloud.velocity.x = physics.friction(cloud.velocity.x, 0.95, cloudDeltaTime);

      // Gentle vertical movement using sine waves with phase offset
      const verticalMovement = Math.sin(timeOffset * 0.3 + cloud.phaseOffset) * cloud.depth * 0.3;
      cloud.velocity.y = verticalMovement * 0.1;

      // Update position with velocity
      cloud.x += cloud.velocity.x * (cloudDeltaTime / 16);
      cloud.y += cloud.velocity.y;

      // Soft vertical boundaries
      cloud.y = math.clamp(cloud.y, 10, height * 0.4);

      // Wrap around screen with smooth transitions
      if (cloud.x > width + cloud.width * 1.5) {
        cloud.x = -cloud.width * 1.5;
        cloud.y = math.randomRange(20, height * 0.3);
        // Reset velocity for natural appearance
        cloud.velocity.x = math.randomRange(-0.5, 0.5);
      } else if (cloud.x < -cloud.width * 1.5) {
        cloud.x = width + cloud.width * 1.5;
        cloud.y = math.randomRange(20, height * 0.3);
        cloud.velocity.x = math.randomRange(-0.5, 0.5);
      }

      // Dynamic opacity based on height and movement
      const heightOpacity = math.map(cloud.y, 10, height * 0.4, 1.2, 0.8);
      const movementOpacity = 0.9 + Math.abs(cloud.velocity.x) * 0.5;
      cloud.opacity = math.clamp(cloud.opacity * heightOpacity * movementOpacity, 0.1, 0.6);
    }
  }

  private render(): void {
    if (!this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const cloud of this.clouds) {
      this.drawCloud(cloud);
    }
  }

  private drawCloud(cloud: CloudConfig): void {
    if (!this.ctx) return;

    this.ctx.save();
    
    // Apply depth-based scaling and opacity
    const depthScale = cloud.depth;
    const baseOpacity = cloud.opacity * depthScale;
    
    // Create cloud with organic, layered appearance
    for (let layer = 0; layer < cloud.layers; layer++) {
      const layerProgress = layer / (cloud.layers - 1);
      
      // Layer-specific offsets for organic shape
      const timeOffset = performance.now() * 0.001;
      const layerNoiseX = this.perlin.noise(timeOffset * 0.2 + layer * 0.3, cloud.id) * cloud.width * 0.1;
      const layerNoiseY = this.perlin.noise(timeOffset * 0.3 + layer * 0.4, cloud.id + 100) * cloud.height * 0.05;
      
      const offsetX = (layer - cloud.layers / 2) * cloud.width * 0.25 + layerNoiseX;
      const offsetY = Math.sin(layer * 1.8 + cloud.phaseOffset) * cloud.height * 0.15 + layerNoiseY;
      
      // Layer opacity variation
      const layerOpacity = baseOpacity * (0.7 + layerProgress * 0.6);
      this.ctx.globalAlpha = layerOpacity;

      // Create gradient for each cloud puff
      const gradient = this.ctx.createRadialGradient(
        cloud.x + cloud.width / 2 + offsetX,
        cloud.y + cloud.height / 2 + offsetY,
        0,
        cloud.x + cloud.width / 2 + offsetX,
        cloud.y + cloud.height / 2 + offsetY,
        cloud.height * 0.6
      );
      
      gradient.addColorStop(0, `rgba(255, 255, 255, ${0.9 + layerProgress * 0.1})`);
      gradient.addColorStop(0.7, `rgba(255, 255, 255, ${0.6 + layerProgress * 0.2})`);
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

      this.ctx.fillStyle = gradient;

      // Draw organic cloud shape using multiple circles
      this.ctx.beginPath();
      
      const centerX = cloud.x + cloud.width / 2 + offsetX;
      const centerY = cloud.y + cloud.height / 2 + offsetY;
      
      // Main cloud body with varying sizes
      const puffCount = 3 + Math.floor(layer);
      for (let puff = 0; puff < puffCount; puff++) {
        const puffOffsetX = Math.sin(puff * 1.2 + layer * 0.5) * cloud.width * 0.15;
        const puffOffsetY = Math.cos(puff * 0.8 + layer * 0.3) * cloud.height * 0.1;
        const puffSize = cloud.height * (0.3 + Math.sin(puff + layer) * 0.1);
        
        this.ctx.moveTo(centerX + puffOffsetX + puffSize, centerY + puffOffsetY);
        this.ctx.arc(
          centerX + puffOffsetX, 
          centerY + puffOffsetY, 
          puffSize, 
          0, 
          Math.PI * 2
        );
      }
      
      this.ctx.fill();

      // Add subtle shadow for depth
      if (layer === cloud.layers - 1) {
        this.ctx.globalAlpha = baseOpacity * 0.3;
        this.ctx.shadowColor = 'rgba(100, 100, 100, 0.3)';
        this.ctx.shadowBlur = cloud.height * 0.8;
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
      }
    }

    // Add wind trail effect for moving clouds
    if (Math.abs(cloud.velocity.x) > 0.1) {
      const trailLength = Math.min(cloud.width * 0.3, 40);
      const trailOpacity = baseOpacity * 0.2 * Math.abs(cloud.velocity.x);
      
      this.ctx.globalAlpha = trailOpacity;
      const trailGradient = this.ctx.createLinearGradient(
        cloud.x - trailLength, cloud.y + cloud.height / 2,
        cloud.x, cloud.y + cloud.height / 2
      );
      
      trailGradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
      trailGradient.addColorStop(1, 'rgba(255, 255, 255, 0.3)');
      
      this.ctx.fillStyle = trailGradient;
      this.ctx.fillRect(
        cloud.x - trailLength, 
        cloud.y, 
        trailLength, 
        cloud.height
      );
    }

    this.ctx.restore();
  }

  setOpacity(opacity: number): void {
    for (const cloud of this.clouds) {
      cloud.opacity = opacity;
    }
  }

  destroy(): void {
    this.stop();
    this.canvas = null;
    this.ctx = null;
    this.clouds = [];
  }
}

export class LightningEffect {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private bolts: Array<{ points: Array<{ x: number; y: number }>; opacity: number; life: number }> = [];
  private animationId: number | null = null;
  private isRunning: boolean = false;
  private lastStrike: number = 0;
  private strikeInterval: number = 5000;

  initialize(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastStrike = Date.now();
    this.loop();
  }

  stop(): void {
    this.isRunning = false;
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  private loop(): void {
    if (!this.isRunning) return;

    this.update();
    this.render();

    const timeSinceLastStrike = Date.now() - this.lastStrike;
    if (timeSinceLastStrike > this.strikeInterval + Math.random() * 5000) {
      this.createLightning();
      this.lastStrike = Date.now();
    }

    this.animationId = requestAnimationFrame(() => this.loop());
  }

  private update(): void {
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      this.bolts[i].life -= 16;
      this.bolts[i].opacity = Math.max(0, this.bolts[i].life / 200);

      if (this.bolts[i].life <= 0) {
        this.bolts.splice(i, 1);
      }
    }
  }

  private render(): void {
    if (!this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const bolt of this.bolts) {
      this.drawLightning(bolt);
    }
  }

  private createLightning(): void {
    const width = this.canvas?.width || window.innerWidth;
    const startX = Math.random() * width;
    const points: Array<{ x: number; y: number }> = [{ x: startX, y: 0 }];
    let currentY = 0;
    const endY = (this.canvas?.height || window.innerHeight) * 0.6;

    while (currentY < endY) {
      currentY += Math.random() * 50 + 20;
      const offsetX = (Math.random() - 0.5) * 100;
      points.push({
        x: startX + offsetX,
        y: currentY,
      });
    }

    this.bolts.push({
      points,
      opacity: 1,
      life: 200,
    });
  }

  private drawLightning(bolt: { points: Array<{ x: number; y: number }>; opacity: number }): void {
    if (!this.ctx) return;

    this.ctx.save();
    this.ctx.globalAlpha = bolt.opacity;

    this.ctx.beginPath();
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 3;
    this.ctx.shadowColor = '#4cc9f0';
    this.ctx.shadowBlur = 20;

    this.ctx.moveTo(bolt.points[0].x, bolt.points[0].y);
    for (let i = 1; i < bolt.points.length; i++) {
      this.ctx.lineTo(bolt.points[i].x, bolt.points[i].y);
    }
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.strokeStyle = '#4cc9f0';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();

    this.ctx.restore();
  }

  setStrikeInterval(interval: number): void {
    this.strikeInterval = interval;
  }

  triggerLightning(): void {
    this.createLightning();
  }

  destroy(): void {
    this.stop();
    this.canvas = null;
    this.ctx = null;
    this.bolts = [];
  }
}

export class FogEffect {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private particles: Array<{ x: number; y: number; size: number; opacity: number; speed: number }> = [];
  private animationId: number | null = null;
  private isRunning: boolean = false;

  initialize(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.createFogParticles();
  }

  private createFogParticles(): void {
    const count = Math.floor((this.canvas?.width || window.innerWidth) / 20);
    this.particles = [];

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * (this.canvas?.width || window.innerWidth),
        y: Math.random() * (this.canvas?.height || window.innerHeight),
        size: Math.random() * 200 + 100,
        opacity: Math.random() * 0.1 + 0.05,
        speed: Math.random() * 0.3 + 0.1,
      });
    }
  }

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.loop();
  }

  stop(): void {
    this.isRunning = false;
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  private loop(): void {
    if (!this.isRunning) return;
    this.update();
    this.render();
    this.animationId = requestAnimationFrame(() => this.loop());
  }

  private update(): void {
    const width = this.canvas?.width || window.innerWidth;

    for (const particle of this.particles) {
      particle.x += particle.speed;
      if (particle.x > width + particle.size) {
        particle.x = -particle.size;
      }
    }
  }

  private render(): void {
    if (!this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, 'rgba(200, 200, 200, 0.3)');
    gradient.addColorStop(1, 'rgba(150, 150, 150, 0.1)');

    for (const particle of this.particles) {
      if (!this.ctx) continue;

      const ctx = this.ctx;
      const g = ctx.createRadialGradient(
        particle.x,
        particle.y,
        0,
        particle.x,
        particle.y,
        particle.size
      );
      g.addColorStop(0, `rgba(180, 180, 180, ${particle.opacity})`);
      g.addColorStop(1, 'rgba(180, 180, 180, 0)');

      ctx.fillStyle = g;
      ctx.fillRect(
        particle.x - particle.size,
        particle.y - particle.size,
        particle.size * 2,
        particle.size * 2
      );
    }
  }

  destroy(): void {
    this.stop();
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
  }
}
