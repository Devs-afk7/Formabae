import Phaser from 'phaser';
import { CharacterRig, type Facing, type Pose } from './CharacterRig';
import { COSMICA, NEILU, RIG } from './defs';

/**
 * Cosmica and Neilu walking as one unit. Their inner hands are solved
 * every frame so they meet at the midpoint: the default way they travel.
 */
export class CouplePair extends Phaser.GameObjects.Container {
  readonly cosmica: CharacterRig;
  readonly neilu: CharacterRig;
  holdingHands = true;
  /** half the gap between them when walking together */
  spacing = 22;
  private speed = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.cosmica = new CharacterRig(scene, -this.spacing, 0, COSMICA);
    this.neilu = new CharacterRig(scene, this.spacing, 0, NEILU);
    this.add([this.cosmica, this.neilu]);
    this.setSize(80, 120);
    scene.add.existing(this);
  }

  setReducedMotion(v: boolean) {
    this.cosmica.reducedMotion = v;
    this.neilu.reducedMotion = v;
  }

  setFacing(f: Facing) {
    this.cosmica.setFacing(f);
    this.neilu.setFacing(f);
  }

  setPose(p: Pose) {
    this.cosmica.setPose(p);
    this.neilu.setPose(p);
  }

  /** set travel speed without touching poses (used while scripted) */
  setSpeedValue(pxPerSec: number) {
    this.speed = pxPerSec;
  }

  setSpeed(pxPerSec: number) {
    this.speed = pxPerSec;
    this.setPose(pxPerSec > 1 ? 'walk' : 'stand');
  }

  tick(dt: number) {
    const sp = (r: CharacterRig) => this.speed || (r.getData('scriptSpeed') as number) || 0;
    this.cosmica.tick(dt, sp(this.cosmica));
    this.neilu.tick(dt, sp(this.neilu));
    // Neilu sits slightly behind in depth so overlaps read naturally
    this.sort('y');
    if (this.holdingHands) this.solveHands();
    else {
      this.cosmica.armOverride.R = null;
      this.neilu.armOverride.L = null;
      this.cosmica.armStretch.R = this.neilu.armStretch.L = 1;
    }
  }

  private solveHands() {
    const c = this.cosmica, n = this.neilu;
    const cs = c.shoulderLocal('R');
    const ns = n.shoulderLocal('L');
    const cS = { x: c.x + cs.x, y: c.y + cs.y };
    const nS = { x: n.x + ns.x, y: n.y + ns.y };
    const mid = { x: (cS.x + nS.x) / 2, y: Math.max(cS.y, nS.y) + RIG.armLen * 0.72 };
    const aim = (rig: CharacterRig, from: { x: number; y: number }, side: 'L' | 'R') => {
      const dx = (mid.x - from.x) / rig.scaleX;
      const dy = (mid.y - from.y) / rig.scaleY;
      const len = Math.hypot(dx, dy);
      rig.armOverride[side] = Math.atan2(-dx, dy);
      rig.armStretch[side] = Phaser.Math.Clamp(len / (RIG.armLen - 1), 0.8, 1.15);
    };
    aim(c, cS, 'R');
    aim(n, nS, 'L');
  }
}
