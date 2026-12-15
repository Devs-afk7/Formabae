import Phaser from 'phaser';
import { ANIMALS, type AnimalDef } from '../data/animals';
import { AnimalRig } from '../characters/AnimalRig';
import { isWalkable, nearestWalkable, type RegionDef } from '../world/Region';
import { mulberry32 } from '../core/rng';

/** Animals that are awake at night instead of by day. */
const NOCTURNAL = new Set(['fennec', 'hedgehog']);

interface Roamer {
  rig: AnimalRig;
  target: { x: number; y: number } | null;
  wait: number;
  speed: number;
}

/**
 * Sanctuary residents: wander near home by day, sleep at night
 * (nocturnal ones the other way round), stop to look at visitors.
 */
export class WildlifeSystem {
  readonly roamers: Roamer[] = [];
  private rng = mulberry32(1234);
  /** id of an animal currently out on a little walk with the couple */
  walkingWith: string | null = null;

  constructor(scene: Phaser.Scene, private region: RegionDef, exclude: string | null) {
    for (const a of ANIMALS) {
      if (a.id === exclude) continue;
      const p = nearestWalkable(region, a.home.x, a.home.y);
      const rig = new AnimalRig(scene, p.x, p.y, a);
      rig.setFacingRight(this.rng() < 0.5);
      this.roamers.push({ rig, target: null, wait: this.rng() * 3, speed: 28 + this.rng() * 26 });
    }
  }

  get(id: string) {
    return this.roamers.find((r) => r.rig.def.id === id);
  }

  remove(id: string) {
    const i = this.roamers.findIndex((r) => r.rig.def.id === id);
    if (i >= 0) {
      this.roamers[i].rig.destroy();
      this.roamers.splice(i, 1);
    }
  }

  update(dt: number, nightness: number, focus: { x: number; y: number }, rm: boolean, frozenId: string | null) {
    const t = dt / 1000;
    for (const r of this.roamers) {
      const a: AnimalDef = r.rig.def;
      r.rig.reducedMotion = rm;
      const sleepy = NOCTURNAL.has(a.species) ? nightness < 0.25 : nightness > 0.6;
      const near = Math.hypot(r.rig.x - focus.x, r.rig.y - focus.y) < 110;
      if (a.id === frozenId || r.rig.isBusy) {
        r.rig.setPose('stand');
        r.rig.tick(dt, 0);
        r.rig.setDepth(r.rig.y);
        continue;
      }
      if (a.id === this.walkingWith) {
        // little walk: trot after the couple
        const tx = focus.x - 60, ty = focus.y + 10;
        this.moveToward(r, tx, ty, t, 130, 40);
      } else if (sleepy) {
        r.rig.setPose(this.rng() < 0.002 ? 'sit' : 'sleep');
        r.target = null;
      } else if (near) {
        // curious about visitors: stop and look
        r.target = null;
        r.rig.setPose('sit');
        r.rig.setFacingRight(focus.x > r.rig.x);
      } else {
        if (!r.target) {
          r.wait -= t;
          if (r.wait <= 0) {
            const ang = this.rng() * Math.PI * 2;
            const dist = this.rng() * a.home.roam;
            const tx = a.home.x + Math.cos(ang) * dist;
            const ty = a.home.y + Math.sin(ang) * dist * 0.6;
            if (isWalkable(this.region, tx, ty) || a.look.bubble) r.target = { x: tx, y: ty };
            r.wait = 2 + this.rng() * 5;
          }
          if (r.rig.pose === 'walk' || r.rig.pose === 'sleep') r.rig.setPose(this.rng() < 0.4 ? 'sit' : 'stand');
        }
        if (r.target) this.moveToward(r, r.target.x, r.target.y, t, r.speed, 3, () => (r.target = null));
      }
      const sp = r.rig.pose === 'walk' ? r.speed : 0;
      r.rig.tick(dt, sp);
      r.rig.setDepth(r.rig.y);
    }
  }

  private moveToward(r: Roamer, tx: number, ty: number, t: number, speed: number, stopDist: number, onArrive?: () => void) {
    const dx = tx - r.rig.x, dy = ty - r.rig.y;
    const d = Math.hypot(dx, dy);
    if (d < stopDist) {
      if (r.rig.pose === 'walk') r.rig.setPose('stand');
      onArrive?.();
      return;
    }
    const step = Math.min(d, speed * t);
    const nx = r.rig.x + (dx / d) * step, ny = r.rig.y + (dy / d) * step;
    if (isWalkable(this.region, nx, ny) || r.rig.def.look.bubble) r.rig.setPosition(nx, ny);
    else {
      r.target = null;
      onArrive?.();
    }
    r.rig.setPose('walk');
    if (Math.abs(dx) > 2) r.rig.setFacingRight(dx > 0);
  }
}

/**
 * The chosen companion: follows a little behind the couple along the
 * path they actually walked, sits when they stop, naps when they rest.
 */
export class Companion {
  readonly rig: AnimalRig;
  private trail: { x: number; y: number }[] = [];
  private idle = 0;
  /** when set, the companion holds still (used by abilities / scenes) */
  scripted = false;

  constructor(scene: Phaser.Scene, def: AnimalDef, x: number, y: number) {
    this.rig = new AnimalRig(scene, x - 60, y + 12, def);
  }

  update(dt: number, pair: { x: number; y: number }, moving: boolean, rm: boolean) {
    const r = this.rig;
    r.reducedMotion = rm;
    const last = this.trail[this.trail.length - 1];
    if (!last || Math.hypot(last.x - pair.x, last.y - pair.y) > 6) this.trail.push({ x: pair.x, y: pair.y });
    if (this.trail.length > 40) this.trail.shift();
    if (this.scripted || r.isBusy) {
      r.tick(dt, 0);
      r.setDepth(r.y);
      return;
    }
    // aim at a point ~10 trail samples behind, offset to Cosmica's side
    const target = this.trail[Math.max(0, this.trail.length - 11)] ?? pair;
    const tx = target.x - 46, ty = target.y + 14;
    const dx = tx - r.x, dy = ty - r.y;
    const d = Math.hypot(dx, dy);
    if (d > 6) {
      const speed = d > 160 ? 220 : d > 60 ? 160 : 90;
      const step = Math.min(d, speed * (dt / 1000));
      r.setPosition(r.x + (dx / d) * step, r.y + (dy / d) * step);
      r.setPose('walk');
      if (Math.abs(dx) > 1.5) r.setFacingRight(dx > 0);
      r.tick(dt, speed);
      this.idle = 0;
    } else {
      this.idle += dt / 1000;
      if (!moving) {
        r.setFacingRight(pair.x > r.x);
        r.setPose(this.idle > 25 ? 'sleep' : this.idle > 3 ? 'sit' : 'stand');
      }
      r.tick(dt, 0);
    }
    r.setDepth(r.y);
  }

  /** teleport (after region change) */
  placeNear(x: number, y: number) {
    this.trail = [];
    this.rig.setPosition(x - 60, y + 14);
  }

  wake() {
    this.idle = 0;
  }
}
