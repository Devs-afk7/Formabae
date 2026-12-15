import Phaser from 'phaser';
import { session } from '../core/Session';
import { getRegion } from '../data/regions';
import { scatterPoints, type RegionDef } from '../world/Region';
import { paintBackdrop, paintGround } from '../render/natureArt';
import { TEX } from '../render/palette';
import { mulberry32 } from '../core/rng';
import { CouplePair } from '../characters/CouplePair';
import { PlayerController } from '../systems/PlayerController';
import { WindSystem } from '../systems/Wind';
import { LightingSystem } from '../systems/Lighting';
import { InteractionSystem } from '../systems/Interactables';
import { HOURS_PER_SECOND, normaliseHour } from '../core/WorldClock';
import { OBSERVATIONS } from '../data/interactions';
import { ui } from '../ui/Hud';

const INV = 1 / TEX;

/** Origin rules per prop family (bottom-centre unless listed). */
const FLAT_PROPS = new Set(['lilypad']);

export class WorldScene extends Phaser.Scene {
  region!: RegionDef;
  pair!: CouplePair;
  controller!: PlayerController;
  wind!: WindSystem;
  lighting!: LightingSystem;
  interactions!: InteractionSystem;
  private saveTimer = 0;
  private hourEmitTimer = 0;
  private tapMarker!: Phaser.GameObjects.Image;

  constructor() {
    super('world');
  }

  create() {
    const st = session.state;
    this.region = getRegion(st.world.regionId);
    const r = this.region;
    const horizon = r.horizon ?? 0;
    if (!st.world.visitedRegions.includes(r.id)) st.world.visitedRegions.push(r.id);

    this.cameras.main.setBounds(0, 0, r.width, r.height).setBackgroundColor('#1f3326');
    this.lighting = new LightingSystem(this, r.width, horizon, r.height);

    // painted world
    this.add.image(0, 0, paintGround(this, {
      key: `ground_${r.id}`,
      width: r.width,
      height: r.height,
      seed: r.seed ?? 1,
      base: ['#90ad73', '#6f8f58'],
      strokes: ['#5f7d4f', '#9cb59a', '#a9bf7f', '#4e6e45', '#c3d4bd', '#7f9d63'],
      paths: r.paths ?? [],
      water: r.water ?? [],
      horizon,
    })).setOrigin(0).setDepth(-995);
    if (horizon > 0) {
      this.add.image(0, 0, paintBackdrop(this, `backdrop_${r.id}`, r.width, horizon + 60, (r.seed ?? 1) + 5))
        .setOrigin(0).setDepth(-990);
    }

    this.wind = new WindSystem();
    this.interactions = new InteractionSystem(this);

    for (const p of r.props) {
      const img = this.add.image(p.x, p.y, p.type).setScale(INV * (p.scale ?? 1));
      if (FLAT_PROPS.has(p.type)) img.setOrigin(0.5).setDepth(p.y - 2000);
      else img.setOrigin(0.5, 1).setDepth(p.y);
      if (p.type.startsWith('tree')) this.wind.add(img, 0.012);
      if (p.interact) {
        this.interactions.add({
          id: p.interact,
          x: p.x,
          y: p.y,
          label: OBSERVATIONS[p.interact]?.label ?? 'Something curious',
          radius: 95,
          sprite: img,
        });
      }
    }
    for (const s of r.scatter ?? []) {
      for (const pt of scatterPoints(r, s, mulberry32(s.seed))) {
        const img = this.add.image(pt.x, pt.y, `${s.type}${pt.variant}`)
          .setOrigin(0.5, 1).setScale(INV * pt.scale).setDepth(pt.y);
        if (s.sway) this.wind.add(img, s.type === 'lily' ? 0.12 : 0.16);
      }
    }
    this.addWaterShimmer();
    this.lighting.enableParticles();

    // the couple
    const start = st.world.x >= 0 ? { x: st.world.x, y: st.world.y } : r.spawn;
    this.pair = new CouplePair(this, start.x, start.y);
    this.pair.setReducedMotion(st.settings.reducedMotion);
    this.controller = new PlayerController(this, r);

    this.cameras.main.startFollow(this.pair, true, 0.08, 0.08, 0, 40);
    this.applyZoom();
    this.scale.on('resize', this.onResize, this);

    this.tapMarker = this.add.image(0, 0, 'softGlow').setScale(0.3).setAlpha(0).setDepth(8400)
      .setBlendMode(Phaser.BlendModes.ADD).setTint(0xfff4d6);
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (!this.controller.enabled) return;
      this.controller.walkTo(p.worldX, p.worldY);
      this.tapMarker.setPosition(p.worldX, p.worldY).setAlpha(0.8).setScale(0.18);
      this.tweens.add({ targets: this.tapMarker, alpha: 0, scale: 0.4, duration: 600 });
    });

    // interactions → observations (full dialogue engine arrives in Phase 02)
    this.interactions.onNearChange = (it) => session.bus.emit('nearInteractable', { id: it?.id ?? null, label: it?.label });
    this.interactions.onTapFar = (it) => this.controller.walkTo(it.x, it.y + 30, () => this.interactions.triggerNearest());
    this.interactions.onTrigger = (it) => {
      if (!ui.dialogueOpen) this.runObservation(it.id);
    };
    const off = session.bus.on('requestInteract', () => this.interactions.triggerNearest());
    this.events.once('shutdown', off);

    this.setupDebug();
    session.bus.emit('regionEntered', { id: r.id, name: r.name });
    this.events.once('shutdown', () => this.scale.off('resize', this.onResize, this));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.persist(true);
    });
    window.addEventListener('pagehide', () => this.persist(true));
  }

  private runObservation(id: string) {
    const obs = OBSERVATIONS[id];
    if (!obs) return;
    this.controller.enabled = false;
    this.controller.stop();
    const pair = this.pair;
    ui.showSequence(obs.lines, (line) => {
      if (line.speaker === 'cosmica' && line.expr) pair.cosmica.setExpression(line.expr as never);
      if (line.speaker === 'neilu' && line.expr) pair.neilu.setExpression(line.expr as never);
    }, () => {
      this.controller.enabled = true;
      pair.cosmica.setExpression('neutral');
      pair.neilu.setExpression('neutral');
      if (!session.state.discoveries.includes(id)) session.state.discoveries.push(id);
      session.markDirty();
    });
  }

  private addWaterShimmer() {
    for (const w of this.region.water ?? []) {
      for (let i = 0; i < 14; i++) {
        const x = w.x + (Math.random() - 0.5) * w.rx * 1.4;
        const y = w.y + (Math.random() - 0.5) * w.ry * 1.2;
        const s = this.add.image(x, y, 'softGlow').setBlendMode(Phaser.BlendModes.ADD)
          .setScale(0.5, 0.06).setAlpha(0).setDepth(y - 1999);
        this.tweens.add({
          targets: s, alpha: { from: 0, to: 0.35 }, x: x + 14, duration: 2200 + Math.random() * 1800,
          yoyo: true, repeat: -1, delay: Math.random() * 3000, ease: 'Sine.easeInOut',
        });
      }
    }
  }

  private applyZoom() {
    const { width, height } = this.scale;
    // aim to show roughly 780×520 world px: close enough to read faces, wide enough to explore
    const z = Phaser.Math.Clamp(Math.sqrt((width * height) / (780 * 520)), 0.7, 2.4);
    this.cameras.main.setZoom(z);
    this.lighting.resize(width, height, z);
  }

  private onResize() {
    this.applyZoom();
  }

  private persist(force = false) {
    const st = session.state;
    st.world.x = Math.round(this.pair.x);
    st.world.y = Math.round(this.pair.y);
    st.world.regionId = this.region.id;
    if (force) session.saveNow();
    else session.markDirty();
  }

  private setupDebug() {
    const kb = this.input.keyboard;
    // gentle time controls (also exposed in the settings panel)
    kb?.on('keydown-OPEN_BRACKET', () => this.shiftHour(-1));
    kb?.on('keydown-CLOSED_BRACKET', () => this.shiftHour(1));
    (window as unknown as Record<string, unknown>).__atlas = {
      session,
      scene: this,
      setHour: (h: number) => { session.state.world.hour = normaliseHour(h); },
    };
  }

  shiftHour(d: number) {
    session.state.world.hour = normaliseHour(session.state.world.hour + d);
  }

  update(time: number, delta: number) {
    const dt = Math.min(delta, 50);
    const st = session.state;
    st.playSeconds += dt / 1000;
    if (st.settings.timeFlows) {
      const before = st.world.hour;
      st.world.hour = normaliseHour(st.world.hour + (dt / 1000) * HOURS_PER_SECOND);
      if (st.world.hour < before) st.world.day += 1;
    }

    const pos = this.controller.update(dt, this.pair);
    this.pair.setPosition(pos.x, pos.y);
    this.pair.setDepth(pos.y);
    const v = this.controller.velocity;
    this.pair.setSpeed(Math.hypot(v.x, v.y));
    this.pair.setFacing(this.controller.lastFacing);
    this.pair.tick(dt);

    const rm = st.settings.reducedMotion;
    this.pair.setReducedMotion(rm);
    this.wind.update(time, this.cameras.main.worldView, rm);
    this.lighting.update(st.world.hour, time);
    this.interactions.update(pos.x, pos.y, time, rm);

    this.hourEmitTimer += dt;
    if (this.hourEmitTimer > 500) {
      this.hourEmitTimer = 0;
      session.bus.emit('hourChanged', { hour: st.world.hour });
    }
    this.saveTimer += dt;
    if (this.saveTimer > 4000) {
      this.saveTimer = 0;
      this.persist();
      session.saveIfDirty();
    }
  }
}
