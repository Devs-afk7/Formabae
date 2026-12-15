import Phaser from 'phaser';
import { lightingAt, type Lighting } from '../core/WorldClock';

/**
 * Applies the world clock to the scene: sky gradient, a multiply tint
 * over everything, warm golden-hour glow and light shafts, stars and
 * fireflies at night. All values interpolate continuously.
 */
export class LightingSystem {
  private sky: Phaser.GameObjects.Graphics;
  private tintRect: Phaser.GameObjects.Rectangle;
  private glowRect: Phaser.GameObjects.Rectangle;
  private vignette: Phaser.GameObjects.Image;
  private shafts: Phaser.GameObjects.Image[] = [];
  private stars: Phaser.GameObjects.Graphics;
  private fireflies?: Phaser.GameObjects.Particles.ParticleEmitter;
  private motes?: Phaser.GameObjects.Particles.ParticleEmitter;
  current: Lighting = lightingAt(12);
  private lastSkyKey = '';

  constructor(private scene: Phaser.Scene, private worldW: number, private horizon: number, private worldH: number) {
    this.sky = scene.add.graphics().setDepth(-1000);
    this.stars = scene.add.graphics().setDepth(-999);
    this.drawStars();

    const cam = scene.cameras.main;
    this.tintRect = scene.add.rectangle(0, 0, 10, 10, 0xffffff).setOrigin(0).setScrollFactor(0).setDepth(9000);
    this.tintRect.setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.glowRect = scene.add.rectangle(0, 0, 10, 10, 0xffb45a, 0).setOrigin(0).setScrollFactor(0).setDepth(9001);
    this.glowRect.setBlendMode(Phaser.BlendModes.ADD);
    for (let i = 0; i < 4; i++) {
      const s = scene.add.image(0, 0, 'lightShaft').setOrigin(0.5, 0).setScrollFactor(0).setDepth(9002)
        .setBlendMode(Phaser.BlendModes.ADD).setAlpha(0).setRotation(-0.42);
      this.shafts.push(s);
    }
    this.vignette = scene.add.image(0, 0, 'vignette').setOrigin(0).setScrollFactor(0).setDepth(9003);
    this.resize(cam.width, cam.height);
  }

  enableParticles() {
    const s = this.scene;
    const area = new Phaser.Geom.Rectangle(0, this.horizon, this.worldW, this.worldH - this.horizon);
    this.fireflies = s.add.particles(0, 0, 'firefly', {
      emitZone: { type: 'random', source: area as unknown as Phaser.Types.GameObjects.Particles.RandomZoneSource },
      lifespan: 6000,
      frequency: 60,
      quantity: 1,
      scale: { min: 0.25, max: 0.55 },
      alpha: { start: 1, end: 0, ease: 'Sine.easeIn' },
      speedX: { min: -10, max: 10 },
      speedY: { min: -14, max: 6 },
      blendMode: 'ADD',
      maxAliveParticles: 220,
    }).setDepth(8000);
    this.motes = s.add.particles(0, 0, 'mote', {
      emitZone: { type: 'random', source: area as unknown as Phaser.Types.GameObjects.Particles.RandomZoneSource },
      lifespan: 7000,
      frequency: 45,
      scale: { min: 0.3, max: 0.7 },
      alpha: { start: 0.8, end: 0 },
      speedX: { min: 4, max: 18 },
      speedY: { min: -8, max: 2 },
      blendMode: 'ADD',
      maxAliveParticles: 260,
    }).setDepth(8001);
  }

  private drawStars() {
    const g = this.stars;
    g.clear();
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 260; i++) {
      const x = rnd() * this.worldW;
      const y = rnd() * this.horizon * 0.75;
      const r = rnd() < 0.08 ? 1.6 : rnd() * 0.9 + 0.4;
      g.fillStyle(0xfff6e0, 0.5 + rnd() * 0.5);
      g.fillCircle(x, y, r);
    }
  }

  /**
   * Screen-fixed overlays are still scaled by camera zoom around the screen
   * centre, so size them in "unzoomed" units to always cover the viewport.
   */
  resize(w: number, h: number, zoom = 1) {
    const vw = w / zoom, vh = h / zoom;
    const ox = (w - vw) / 2, oy = (h - vh) / 2;
    const pad = 4 / zoom;
    for (const r of [this.tintRect, this.glowRect]) r.setPosition(ox - pad, oy - pad).setSize(vw + pad * 2, vh + pad * 2);
    this.vignette.setPosition(ox, oy).setDisplaySize(vw, vh);
    this.shafts.forEach((s, i) => s.setPosition(ox + vw * (0.15 + i * 0.22), oy - 40 / zoom).setDisplaySize(vw * 0.13, vh * 1.5));
  }

  private lastZoom = -1;
  private lastW = -1;

  update(hour: number, timeMs: number) {
    // keep overlays covering the screen through camera zoom tweens and resizes
    const cam = this.scene.cameras.main;
    if (cam.zoom !== this.lastZoom || cam.width !== this.lastW) {
      this.lastZoom = cam.zoom;
      this.lastW = cam.width;
      this.resize(cam.width, cam.height, cam.zoom);
    }
    const L = (this.current = lightingAt(hour));
    // sky: redraw only when the colour visibly changes
    const keyStr = `${L.sky[0]}-${L.sky[1]}`;
    if (keyStr !== this.lastSkyKey) {
      this.lastSkyKey = keyStr;
      this.sky.clear();
      this.sky.fillGradientStyle(L.sky[0], L.sky[0], L.sky[1], L.sky[1], 1);
      this.sky.fillRect(0, 0, this.worldW, this.horizon + 40);
    }
    this.stars.setAlpha(L.stars * (0.85 + Math.sin(timeMs / 900) * 0.15));
    this.tintRect.fillColor = L.tint;
    this.glowRect.fillAlpha = L.warmth * 0.17;
    this.shafts.forEach((s, i) => s.setAlpha(L.warmth * (0.18 + 0.08 * Math.sin(timeMs / 2400 + i * 1.7))));
    const night = L.stars;
    if (this.fireflies) this.fireflies.alpha = night * 0.95;
    if (this.motes) this.motes.alpha = (1 - night) * 0.6;
  }
}
