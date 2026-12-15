import Phaser from 'phaser';
import { session } from '../core/Session';
import { getRegion } from '../data/regions';
import { pointInShape, scatterPoints, type ExitDef, type RegionDef } from '../world/Region';
import { paintBackdrop, paintGround } from '../render/natureArt';
import { TEX } from '../render/palette';
import { mulberry32 } from '../core/rng';
import { CouplePair } from '../characters/CouplePair';
import { PlayerController } from '../systems/PlayerController';
import { WindSystem } from '../systems/Wind';
import { LightingSystem } from '../systems/Lighting';
import { InteractionSystem } from '../systems/Interactables';
import { HOURS_PER_SECOND, normaliseHour } from '../core/WorldClock';
import { INTERACTIONS } from '../data/dialogue';
import { evalCondition } from '../core/Dialogue';
import { ui } from '../ui/Hud';
import { audio } from '../audio/AudioManager';
import { Director } from '../story/Director';
import { runOpening } from '../story/opening';
import { refreshObjective } from '../story/objectives';
import { WildlifeSystem, Companion } from '../systems/Wildlife';
import { getAnimal, type AnimalDef } from '../data/animals';
import { AnimalRig } from '../characters/AnimalRig';
import { openAnimal, useCompanionAbility, nearestSpot } from '../story/companionStory';
import { REGIONS } from '../data/regions';
import { nearestWalkable } from '../world/Region';
import { RestController } from '../systems/RestController';
import { CampController } from '../systems/CampController';
import { shadowAt } from '../core/Sky';
import { phaseOf, type DayPhase } from '../core/WorldClock';
import { pickBark } from '../data/barks';

const INV = 1 / TEX;

/** Props drawn flat on the ground (below everything that stands). */
const FLAT_PROPS = new Set(['lilypad', 'bridge', 'steppingStones', 'photo']);

/** Depth band for things lying flat on the ground: above the ground (-995), below anything standing. */
const flatDepth = (y: number) => -950 + y / 100;

/** Per-page-load flags (not saved). */
const runtime = { titleDone: false, fadeInOnCreate: false };

export class WorldScene extends Phaser.Scene {
  region!: RegionDef;
  pair!: CouplePair;
  controller!: PlayerController;
  wind!: WindSystem;
  lighting!: LightingSystem;
  interactions!: InteractionSystem;
  director!: Director;
  /** true while a scripted moment owns the characters and camera */
  cutscene = false;
  private saveTimer = 0;
  private hourEmitTimer = 0;
  private tapMarker!: Phaser.GameObjects.Image;
  private transitioning = false;
  private lockedCooldown = 0;
  private fog: Phaser.GameObjects.Image[] = [];
  wildlife?: WildlifeSystem;
  companion?: Companion;
  rest!: RestController;
  camp!: CampController;
  private fallsSprite?: Phaser.GameObjects.TileSprite;
  /** trees and buildings that fade when the couple walks behind them */
  private tallProps: Phaser.GameObjects.Image[] = [];
  private scatterImgs: Phaser.GameObjects.Image[] = [];
  private nightGlows: Phaser.GameObjects.Image[] = [];
  /** animal whose card is open (holds still) */
  focusAnimal: string | null = null;
  /** set by the animal card when "choose" is pressed */
  pendingChoose: string | null = null;
  private senseTimer = 0;
  private sparkleTimer = 0;

  constructor() {
    super('world');
  }

  create() {
    const st = session.state;
    this.region = getRegion(st.world.regionId);
    const r = this.region;
    const horizon = r.horizon ?? 0;
    this.transitioning = false;
    this.cutscene = false;
    this.fog = [];
    this.tallProps = [];
    this.scatterImgs = [];
    this.nightGlows = [];
    this.shimmer = [];
    this.lastPhase = null;
    if (!st.world.visitedRegions.includes(r.id)) st.world.visitedRegions.push(r.id);
    if (!st.world.unlockedRegions.includes(r.id)) st.world.unlockedRegions.push(r.id);

    this.cameras.main.setBounds(0, 0, r.width, r.height).setBackgroundColor('#1f3326');
    this.lighting = new LightingSystem(this, r.width, horizon, r.height);

    const pal = r.palette ?? {
      base: ['#90ad73', '#6f8f58'] as [string, string],
      strokes: ['#5f7d4f', '#9cb59a', '#a9bf7f', '#4e6e45', '#c3d4bd', '#7f9d63'],
    };
    this.add.image(0, 0, paintGround(this, {
      key: `ground_${r.id}`,
      width: r.width,
      height: r.height,
      seed: r.seed ?? 1,
      base: pal.base,
      strokes: pal.strokes,
      paths: r.paths ?? [],
      water: r.water ?? [],
      rivers: r.rivers ?? [],
      horizon,
    })).setOrigin(0).setDepth(-995);
    if (horizon > 0) {
      this.add.image(0, 0, paintBackdrop(this, `backdrop_${r.id}`, r.width, horizon + 60, (r.seed ?? 1) + 5, r.backdrop, r.fallsX))
        .setOrigin(0).setDepth(-990);
    }

    this.wind = new WindSystem();
    this.interactions = new InteractionSystem(this);
    this.buildProps();
    this.addWaterShimmer();
    if (r.canopy) this.buildCanopy();
    this.lighting.enableParticles();

    // the couple
    const start = st.world.x >= 0 ? { x: st.world.x, y: st.world.y } : r.spawn;
    this.pair = new CouplePair(this, start.x, start.y);
    this.pair.setReducedMotion(st.settings.reducedMotion);
    this.controller = new PlayerController(this, r);
    this.director = new Director(this, this.pair);
    this.director.cueHandler = (cue) => this.onCue(cue);

    // wildlife and the travelling companion
    this.wildlife = undefined;
    this.companion = undefined;
    if (r.id === 'sanctuary') {
      this.wildlife = new WildlifeSystem(this, r, st.companion.id);
      for (const ro of this.wildlife.roamers) this.registerAnimal(ro.rig.def.id);
    }
    const compDef = getAnimal(st.companion.id);
    if (compDef) this.companion = new Companion(this, compDef, start.x, start.y);
    ui.badge.set(compDef ?? null);
    ui.badge.onUse = () => void useCompanionAbility(this);
    this.input.keyboard?.on('keydown-Q', () => void useCompanionAbility(this));

    this.cameras.main.startFollow(this.pair, true, 0.08, 0.08, 0, 40);
    this.applyZoom();
    this.scale.on('resize', this.onResize, this);

    this.tapMarker = this.add.image(0, 0, 'softGlow').setScale(0.3).setAlpha(0).setDepth(8400)
      .setBlendMode(Phaser.BlendModes.ADD).setTint(0xfff4d6);
    this.rest = new RestController(this);
    this.camp = new CampController(this);
    ui.bag.toolAction = (u) => this.rest.toolAction(u) ?? this.camp.toolAction(u);
    ui.bag.onUse = (u) => (u === 'camp' ? this.camp.useTool(u) : this.rest.useTool(u));
    const campNow = () => {
      if (!this.canControl()) return;
      if (this.camp.here) void this.camp.enter();
      else void this.camp.setup();
    };
    ui.onCamp = campNow;
    ui.campBtn.hidden = r.outdoor === false;
    this.input.keyboard?.on('keydown-C', campNow);
    this.input.keyboard?.on('keydown-B', () => {
      if (!this.cutscene && !ui.animalCard.isOpen) ui.bag.toggle();
    });

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.rest.handleTap(p.worldX, p.worldY)) return;
      if (!this.canControl()) return;
      this.controller.walkTo(p.worldX, p.worldY);
      this.tapMarker.setPosition(p.worldX, p.worldY).setAlpha(0.8).setScale(0.18);
      this.tweens.add({ targets: this.tapMarker, alpha: 0, scale: 0.4, duration: 600 });
    });

    this.interactions.onNearChange = (it) => session.bus.emit('nearInteractable', { id: it?.id ?? null, label: it?.label });
    this.interactions.onTapFar = (it) => {
      if (this.canControl()) this.controller.walkTo(it.x, it.y + 34, () => this.interactions.triggerNearest());
    };
    this.interactions.onTrigger = (it) => {
      if (!this.canControl()) return;
      if (it.id.startsWith('animal:')) void openAnimal(this, it.id.slice(7));
      else if (it.id === 'our_chairs') void this.rest.sitDown();
      else if (it.id === 'our_camp') void this.camp.enter();
      else void this.runInteraction(it.id);
    };
    const offs = [
      session.bus.on('requestInteract', () => this.interactions.triggerNearest()),
    ];

    this.setupDebug();
    audio.setAmbience((r.ambience as never) ?? 'meadow');
    const onHide = () => {
      if (document.hidden) this.persist(true);
    };
    const onPageHide = () => this.persist(true);
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onPageHide);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResize, this);
      offs.forEach((f) => f());
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onPageHide);
    });

    void this.begin();
  }

  /** Title screen (once per page load), then story beats for this region. */
  private async begin() {
    if (runtime.fadeInOnCreate) {
      runtime.fadeInOnCreate = false;
      void ui.fadeTo(0, 700, '#1f3326');
    }
    if (!runtime.titleDone) {
      this.cutscene = true;
      const cam = this.cameras.main;
      cam.stopFollow();
      cam.setZoom(Math.max(0.9, this.baseZoom() * 0.8));
      cam.centerOn(Math.min(this.region.width / 2, this.pair.x + 200), (this.region.horizon ?? 300) - 20);
      const hasProgress = !!session.state.story.flags.openingDone;
      const choice = await ui.showTitle(hasProgress);
      runtime.titleDone = true;
      if (choice === 'new' && hasProgress) {
        session.reset();
        this.scene.restart();
        return;
      }
      this.cutscene = false;
      ui.setCinematic(false);
      cam.startFollow(this.pair, true, 0.08, 0.08, 0, 40);
      cam.setZoom(this.baseZoom());
    }
    if (this.region.id === 'firstMeadow' && !session.state.story.flags.openingDone) {
      await runOpening(this);
    } else {
      session.bus.emit('regionEntered', { id: this.region.id, name: this.region.name });
    }
    if (this.region.id === 'willowbrook') session.state.story.flags.reachedBrook = true;
    if (this.region.id === 'sanctuary' && !session.state.story.flags.sanctuaryArrived) {
      await this.runInteraction('sanctuary_arrival');
    }
    if (this.region.id === 'wildwood' && !session.state.story.flags.wildwoodArrived) {
      await this.runInteraction('wildwood_arrival');
    }
    this.updateObjective();
  }

  private registerAnimal(id: string) {
    const ro = this.wildlife?.get(id);
    if (!ro) return;
    const d = ro.rig.def;
    this.interactions.add({
      id: `animal:${id}`,
      x: ro.rig.x,
      y: ro.rig.y,
      label: `${d.name} the ${d.speciesName.toLowerCase()}`,
      radius: 85,
      follow: ro.rig,
      markerHeight: d.look.legs.len + d.look.body.h + d.look.head.r + 10,
    });
  }

  /** Put a previously chosen companion back in the sanctuary. */
  returnToHerd(def: AnimalDef) {
    if (!this.wildlife) return;
    const p = nearestWalkable(this.region, def.home.x, def.home.y);
    const rig = new AnimalRig(this, p.x, p.y, def);
    this.wildlife.roamers.push({ rig, target: null, wait: 1, speed: 40 });
    this.registerAnimal(def.id);
  }

  private onCue(cue: string) {
    if (cue === 'liftFog') {
      for (const f of this.fog) this.tweens.add({ targets: f, alpha: 0, duration: 2200, onComplete: () => f.destroy() });
      this.fog = [];
      this.interactions.remove('brook_fog');
      audio.chime();
    }
  }

  updateObjective() {
    refreshObjective(session.state);
    ui.setObjective(session.state.story.objective);
  }

  canControl() {
    return !this.cutscene && !this.transitioning && !ui.dialogueOpen && !this.rest?.placing;
  }

  private lastPhase: DayPhase | null = null;
  private todTimer = 0;
  private shimmer: Phaser.GameObjects.Image[] = [];

  /** Shadows, water colour, wildlife and little spoken lines follow the clock. */
  private applyTimeOfDay(dt: number) {
    const st = session.state;
    const sh = shadowAt(st.world.hour);
    this.pair.cosmica.setShadow(sh.dx, sh.stretch, sh.alpha);
    this.pair.neilu.setShadow(sh.dx, sh.stretch, sh.alpha);
    this.companion?.rig.setShadow(sh.dx, sh.stretch, sh.alpha);
    this.todTimer += dt;
    if (this.todTimer < 500) return;
    this.todTimer = 0;
    for (const r of this.wildlife?.roamers ?? []) r.rig.setShadow(sh.dx, sh.stretch, sh.alpha);
    // water picks up the sky: warm at golden hour, silver-blue under the moon
    const L = this.lighting.current;
    const tint = L.stars > 0.5 ? 0xbfd0ff : L.warmth > 0.5 ? 0xffd9a0 : 0xffffff;
    for (const s of this.shimmer) s.setTint(tint);
    for (const g of this.nightGlows) g.setAlpha(Math.max(0, L.stars - 0.3) * 0.65);
    const ph = phaseOf(st.world.hour);
    if (this.lastPhase && ph !== this.lastPhase && !this.cutscene && !ui.dialogueOpen) {
      const b = pickBark(ph, st);
      if (b) {
        ui.bark(b.speaker, b.text);
        st.story.flags[`bark:${b.id}`] = true;
        st.story.flags.lastBark = b.id;
        (b.speaker === 'neilu' ? this.pair.neilu : this.pair.cosmica).setExpression('smile');
      }
    }
    this.lastPhase = ph;
  }

  /** Trees/buildings in front of the couple (or companion) go translucent. */
  private fadeOccluders() {
    const px = this.pair.x, py = this.pair.y;
    const cx = this.companion?.rig.x ?? -9999, cy = this.companion?.rig.y ?? -9999;
    for (const img of this.tallProps) {
      const w = img.displayWidth * 0.42;
      const top = img.y - img.displayHeight;
      const covers = (x: number, y: number) => y < img.y && y > top + 10 && Math.abs(x - img.x) < w;
      const target = covers(px, py - 40) || covers(cx, cy - 10) ? 0.38 : 1;
      if (Math.abs(img.alpha - target) > 0.01) img.setAlpha(Phaser.Math.Linear(img.alpha, target, 0.15));
    }
  }

  /** Waterfall: a scrolling water strip from the cliff notch into the pool, with mist. */
  private buildFalls(x: number, poolY: number) {
    const top = (this.region.horizon ?? 400) * 0.25;
    this.fallsSprite = this.add.tileSprite(x, top, 130, poolY - top, 'fallsStreak').setOrigin(0.5, 0).setDepth(-980).setAlpha(0.9);
    this.fallsSprite.setTileScale(INV, INV);
    for (let i = 0; i < 10; i++) {
      const m = this.add.image(x + (Math.random() - 0.5) * 200, poolY - 30 + Math.random() * 30, 'mist')
        .setScale(INV * (2 + Math.random() * 2)).setAlpha(0.5).setDepth(flatDepth(poolY) + 1);
      this.tweens.add({ targets: m, y: m.y - 30, alpha: 0.15, duration: 2500 + Math.random() * 2000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  /** Forest canopy: drifting dappled shade and pools of light. */
  private buildCanopy() {
    const r = this.region;
    const rng = mulberry32(17);
    for (let i = 0; i < 70; i++) {
      const x = rng() * r.width, y = (r.horizon ?? 0) + rng() * (r.height - (r.horizon ?? 0));
      const shade = rng() < 0.7;
      const s = this.add.image(x, y, 'softGlow').setScale(4 + rng() * 5, 3 + rng() * 3).setDepth(7400)
        .setTint(shade ? 0x1f3326 : 0xfff0c8).setAlpha(shade ? 0.28 : 0.16);
      if (!shade) s.setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: s, x: x + 30 + rng() * 30, duration: 6000 + rng() * 5000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  private buildProps() {
    const r = this.region;
    for (const p of r.props) {
      if (p.type === 'fallsPool') {
        this.buildFalls(p.x, p.y - 40);
        continue;
      }
      if (p.type === 'fogbank') {
        this.buildFog(p.x, p.y);
        if (p.interact && !session.state.story.flags.sanctuaryOpen) {
          this.interactions.add({ id: p.interact, x: p.x - 120, y: p.y, label: INTERACTIONS[p.interact]?.label ?? '', radius: 140 });
        }
        continue;
      }
      const img = this.add.image(p.x, p.y, p.type).setScale(INV * (p.scale ?? 1));
      if (FLAT_PROPS.has(p.type)) img.setOrigin(0.5).setDepth(flatDepth(p.y));
      else img.setOrigin(0.5, 1).setDepth(p.y);
      if (p.type.startsWith('tree') || p.type.startsWith('birch') || p.type === 'willow' || p.type.startsWith('pine')) {
        this.wind.add(img, 0.012);
        this.tallProps.push(img);
      }
      if (p.type === 'hut') this.tallProps.push(img);
      if (p.type === 'glowShroom') {
        // shines above the night darkness, like the lantern
        this.nightGlows.push(this.add.image(p.x, p.y - 6, 'softGlow').setBlendMode(Phaser.BlendModes.ADD)
          .setTint(0x9fe0c8).setScale(0.3).setAlpha(0).setDepth(9005));
      }
      if (p.type === 'reeds') this.wind.add(img, 0.14);
      if (p.interact) {
        this.interactions.add({
          id: p.interact,
          x: p.x,
          y: p.y,
          label: INTERACTIONS[p.interact]?.label ?? 'Something curious',
          radius: 95,
          sprite: img,
        });
      }
    }
    for (const s of r.scatter ?? []) {
      for (const pt of scatterPoints(r, s, mulberry32(s.seed))) {
        const img = this.add.image(pt.x, pt.y, s.variants === 1 ? s.type : `${s.type}${pt.variant}`)
          .setOrigin(0.5, 1).setScale(INV * pt.scale).setDepth(pt.y);
        if (s.sway) this.wind.add(img, s.type === 'lily' ? 0.12 : 0.16);
        this.scatterImgs.push(img);
      }
    }
  }

  /** Gently tuck away flowers/grass under a blanket or chairs; returns them for restoring. */
  clearScatter(x: number, y: number, rx: number, ry: number) {
    const hidden: Phaser.GameObjects.Image[] = [];
    for (const img of this.scatterImgs) {
      const dx = (img.x - x) / rx, dy = (img.y - y) / ry;
      if (dx * dx + dy * dy <= 1 && img.visible) {
        img.setVisible(false);
        hidden.push(img);
      }
    }
    return hidden;
  }

  private buildFog(x: number, y: number) {
    if (session.state.story.flags.sanctuaryOpen) return;
    const rng = mulberry32(99);
    for (let i = 0; i < 26; i++) {
      const fx = x + (rng() - 0.3) * 360;
      const fy = y + (rng() - 0.5) * 700;
      const f = this.add.image(fx, fy, 'softGlow').setTint(0xf4efe1).setAlpha(0.55 + rng() * 0.3)
        .setScale(3 + rng() * 3, 2 + rng() * 2).setDepth(7000);
      this.fog.push(f);
      this.tweens.add({ targets: f, x: fx + 40 + rng() * 40, duration: 5000 + rng() * 4000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  async runInteraction(id: string) {
    const entry = INTERACTIONS[id];
    if (!entry) return;
    this.controller.stop();
    this.cutscene = true;
    await this.director.say(entry.conv);
    this.pair.cosmica.setExpression('neutral');
    this.pair.neilu.setExpression('neutral');
    if (entry.discovery && !session.state.discoveries.includes(id)) {
      session.state.discoveries.push(id);
      audio.chime();
    }
    this.cutscene = false;
    this.updateObjective();
    session.markDirty();
  }

  private addWaterShimmer() {
    const spots: { x: number; y: number; rx: number; ry: number }[] = [...(this.region.water ?? [])];
    for (const rv of this.region.rivers ?? []) {
      for (const [x, y] of rv.points) spots.push({ x, y, rx: rv.width * 0.4, ry: rv.width * 0.6 });
    }
    const rng = mulberry32(5);
    for (const w of spots) {
      const n = Math.max(3, Math.round((w.rx * w.ry) / 2500));
      for (let i = 0; i < n; i++) {
        const x = w.x + (rng() - 0.5) * w.rx * 1.4;
        const y = w.y + (rng() - 0.5) * w.ry * 1.2;
        const s = this.add.image(x, y, 'softGlow').setBlendMode(Phaser.BlendModes.ADD)
          .setScale(0.5, 0.06).setAlpha(0).setDepth(flatDepth(y) + 0.5);
        this.shimmer.push(s);
        this.tweens.add({
          targets: s, alpha: { from: 0, to: 0.35 }, x: x + 14, duration: 2200 + rng() * 1800,
          yoyo: true, repeat: -1, delay: rng() * 3000, ease: 'Sine.easeInOut',
        });
      }
    }
  }

  baseZoom() {
    const { width, height } = this.scale;
    // aim to show roughly 780×520 world px: close enough to read faces, wide enough to explore
    return Phaser.Math.Clamp(Math.sqrt((width * height) / (780 * 520)), 0.7, 2.4);
  }

  private applyZoom() {
    const z = this.baseZoom();
    if (!this.cutscene) this.cameras.main.setZoom(z);
    this.lighting.resize(this.scale.width, this.scale.height, this.cameras.main.zoom);
  }

  private onResize() {
    this.applyZoom();
  }

  private persist(force = false) {
    if (this.transitioning) return;
    const st = session.state;
    st.world.x = Math.round(this.pair.x);
    st.world.y = Math.round(this.pair.y);
    st.world.regionId = this.region.id;
    if (force) session.saveNow();
    else session.markDirty();
  }

  private checkExits(dt: number) {
    if (this.lockedCooldown > 0) this.lockedCooldown -= dt;
    const { x, y } = this.pair;
    for (const e of this.region.exits) {
      if (!pointInShape({ kind: 'rect', x: e.x, y: e.y, w: e.w, h: e.h, tag: 'wall' }, x, y)) continue;
      if (e.requires && !evalCondition({ flag: e.requires }, session.state)) {
        this.blockedAtExit(e);
      } else void this.travel(e);
      return;
    }
  }

  private blockedAtExit(e: ExitDef) {
    // step back out of the exit zone, towards the region centre
    const cx = this.region.width / 2;
    this.pair.x += this.pair.x > cx ? -46 : 46;
    this.controller.stop();
    if (this.lockedCooldown > 0) return;
    this.lockedCooldown = 4000;
    if (e.lockedConv) {
      void this.runInteraction(e.lockedConv).then(() => {
        // the conversation itself may open the way (e.g. choosing to leave together)
        if (e.requires && evalCondition({ flag: e.requires }, session.state)) void this.travel(e);
      });
    } else if (e.lockedLine) ui.toast(e.lockedLine, 2800);
  }

  private async travel(e: ExitDef) {
    if (!REGIONS[e.to]) {
      ui.toast('The way ahead is still too tangled to pass.', 2800);
      return;
    }
    this.transitioning = true;
    this.controller.stop();
    if (session.state.chairs) {
      this.rest.autoPack();
      ui.toast('Neilu folds the chairs and tucks them under his arm.', 2400);
    }
    if (session.state.camp) {
      this.camp.autoPack();
      ui.toast('They pack up camp and carry it along.', 2400);
    }
    const st = session.state;
    st.world.regionId = e.to;
    st.world.x = e.arrive.x;
    st.world.y = e.arrive.y;
    session.saveNow();
    await ui.fadeTo(1, 600, '#1f3326');
    runtime.fadeInOnCreate = true;
    this.scene.restart();
  }

  private setupDebug() {
    const kb = this.input.keyboard;
    kb?.on('keydown-OPEN_BRACKET', () => this.shiftHour(-1));
    kb?.on('keydown-CLOSED_BRACKET', () => this.shiftHour(1));
    if (import.meta.env.DEV) {
      (window as unknown as Record<string, unknown>).__atlas = {
        session,
        scene: this,
        audio,
        setHour: (h: number) => { session.state.world.hour = normaliseHour(h); },
      };
    }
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

    const rm = st.settings.reducedMotion;
    if (!this.cutscene && !this.transitioning) {
      this.controller.enabled = !ui.dialogueOpen;
      const pos = this.controller.update(dt, this.pair);
      this.pair.setPosition(pos.x, pos.y);
      const v = this.controller.velocity;
      this.pair.setSpeed(Math.hypot(v.x, v.y));
      this.pair.setFacing(this.controller.lastFacing);
      this.checkExits(dt);
    } else {
      this.pair.setSpeedValue(0);
    }
    this.pair.setDepth(this.pair.y);
    this.pair.tick(dt);
    this.pair.setReducedMotion(rm);

    this.wind.update(time, this.cameras.main.worldView, rm);
    this.lighting.update(st.world.hour, time);
    if (this.rest.placing) this.rest.updateGhost();
    this.camp.update(time);
    this.applyTimeOfDay(dt);
    if (this.fallsSprite) this.fallsSprite.tilePositionY -= dt * (rm ? 0.05 : 0.35);
    if (this.cutscene) this.interactions.update(-99999, -99999, time, rm);
    else this.interactions.update(this.pair.x, this.pair.y, time, rm);
    this.fadeOccluders();

    const moving = Math.hypot(this.controller.velocity.x, this.controller.velocity.y) > 1;
    this.wildlife?.update(dt, this.lighting.current.stars, this.pair, rm, this.focusAnimal);
    this.companion?.update(dt, this.pair, moving, rm);
    this.senseTimer += dt;
    if (this.companion && this.senseTimer > 300) {
      this.senseTimer = 0;
      const def = this.companion.rig.def;
      const s = nearestSpot(this, this.pair.x, this.pair.y, 1.8);
      const can = !!s && def.ability in s.outcomes;
      ui.badge.sensing(can);
      this.sparkleTimer -= 300;
      if (can && this.sparkleTimer <= 0 && !this.cutscene) {
        this.sparkleTimer = 3000;
        this.companion.rig.setFacingRight(s!.x > this.companion.rig.x);
        this.companion.rig.setExpression('curious');
        this.companion.rig.burst('sparkle', 2);
      }
    }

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
