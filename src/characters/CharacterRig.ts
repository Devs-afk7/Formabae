import Phaser from 'phaser';
import { RIG, type CharacterDef, type Expression } from './defs';
import { PART, key, torsoSize } from '../render/characterArt';
import { TEX } from '../render/palette';

export type Facing = 'down' | 'up' | 'left' | 'right';
export type Pose = 'stand' | 'walk' | 'sit' | 'sitGround' | 'crouch' | 'lie';

const INV = 1 / TEX;

/**
 * A puppet built from painted parts. Every animation in the game (walking,
 * sitting, blushing, petting, falling, sleeping) is expressed as pose +
 * expression + optional per-limb overrides on this one rig, which keeps
 * the characters visually consistent everywhere.
 */
export class CharacterRig extends Phaser.GameObjects.Container {
  readonly def: CharacterDef;
  private bodyRoot: Phaser.GameObjects.Container;
  private legL: Phaser.GameObjects.Image;
  private legR: Phaser.GameObjects.Image;
  private torso: Phaser.GameObjects.Image;
  readonly armL: Phaser.GameObjects.Image;
  readonly armR: Phaser.GameObjects.Image;
  private head: Phaser.GameObjects.Container;
  private headSkin: Phaser.GameObjects.Image;
  private face: Phaser.GameObjects.Image;
  private hairFront: Phaser.GameObjects.Image;
  private hairBack: Phaser.GameObjects.Image;
  private headBack: Phaser.GameObjects.Image;
  private shadow: Phaser.GameObjects.Ellipse;

  pose: Pose = 'stand';
  facing: Facing = 'down';
  expression: Expression = 'neutral';
  private phase = Math.random() * 10;
  private blinkTimer = 2 + Math.random() * 3;
  private blinking = 0;
  /** rotation overrides per arm; null = animated */
  armOverride: { L: number | null; R: number | null } = { L: null, R: null };
  armStretch = { L: 1, R: 1 };
  headTilt = 0;
  /** whole-upper-body lean (rad, + = towards the right) */
  lean = 0;
  /** extra sideways head offset (px) */
  headShift = 0;
  reducedMotion = false;
  /** horizontal look offset for the face (-1..1), independent of facing */
  look = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, def: CharacterDef) {
    super(scene, x, y);
    this.def = def;
    const img = (k: string, ox: number, oy: number, w: number, h: number) =>
      scene.add.image(0, 0, k).setOrigin(ox / w, oy / h).setScale(INV);

    this.shadow = scene.add.ellipse(0, 0, 30, 9, 0x1f3326, 0.22);
    const L = PART.leg, A = PART.arm, H = PART.head, F = PART.face, HF = PART.hairFront, HB = PART.hairBack, HK = PART.headBack;
    const T = torsoSize(def);
    this.legL = img(key(def, 'leg'), L.ox, L.oy, L.w, L.h).setPosition(-4.6, RIG.hipY);
    this.legR = img(key(def, 'leg'), L.ox, L.oy, L.w, L.h).setPosition(4.6, RIG.hipY).setFlipX(true);
    this.torso = img(key(def, 'torso'), T.ox, T.oy, T.w, T.h).setPosition(0, RIG.hipY);
    this.armL = img(key(def, 'arm'), A.ox, A.oy, A.w, A.h).setPosition(-def.shoulder - 0.5, RIG.shoulderY + 1);
    this.armR = img(key(def, 'arm'), A.ox, A.oy, A.w, A.h).setPosition(def.shoulder + 0.5, RIG.shoulderY + 1).setFlipX(true);
    this.hairBack = img(key(def, 'hairBack'), HB.ox, HB.oy, HB.w, HB.h).setPosition(0, RIG.headY);
    this.headSkin = img(key(def, 'head'), H.ox, H.oy, H.w, H.h);
    this.face = img(key(def, 'face_neutral'), F.ox, F.oy, F.w, F.h).setPosition(0, 3);
    this.hairFront = img(key(def, 'hairFront'), HF.ox, HF.oy, HF.w, HF.h);
    this.headBack = img(key(def, 'headBack'), HK.ox, HK.oy, HK.w, HK.h).setVisible(false);
    this.head = scene.add.container(0, RIG.headY, [this.headSkin, this.face, this.hairFront, this.headBack]);

    this.bodyRoot = scene.add.container(0, 0, [this.hairBack, this.torso, this.armL, this.armR, this.head]);
    this.add([this.shadow, this.legL, this.legR, this.bodyRoot]);
    this.setScale(def.scale);
    this.setSize(40, 110);
    scene.add.existing(this);
  }

  setExpression(e: Expression) {
    this.expression = e;
    this.refreshFace();
    return this;
  }

  private refreshFace() {
    const closed = this.blinking > 0 && ['neutral', 'smile', 'blush', 'thinking', 'pout'].includes(this.expression);
    this.face.setTexture(key(this.def, `face_${closed ? 'sleepy' : this.expression}`));
  }

  setFacing(f: Facing) {
    if (f === this.facing) return this;
    this.facing = f;
    const back = f === 'up';
    this.face.setVisible(!back);
    this.hairFront.setVisible(!back);
    this.headBack.setVisible(back);
    // long hair covers the back when walking away
    if (back) this.bodyRoot.bringToTop(this.hairBack);
    else this.bodyRoot.sendToBack(this.hairBack);
    return this;
  }

  setPose(p: Pose) {
    this.pose = p;
    return this;
  }

  /** advance animation; `speed` is px/s of travel (0 when still) */
  tick(dt: number, speed: number) {
    const rm = this.reducedMotion;
    const t = dt / 1000;
    // blinking
    this.blinkTimer -= t;
    if (this.blinkTimer <= 0 && this.blinking <= 0) {
      this.blinking = 0.13;
      this.blinkTimer = 2.5 + Math.random() * 3.5;
      this.refreshFace();
    } else if (this.blinking > 0) {
      this.blinking -= t;
      if (this.blinking <= 0) this.refreshFace();
    }

    const lookX = this.facing === 'left' ? -3.6 : this.facing === 'right' ? 3.6 : 0;
    this.face.x = Phaser.Math.Linear(this.face.x, lookX + this.look * 2, 0.2);
    this.hairFront.x = this.face.x * 0.3;
    this.headSkin.x = this.face.x * 0.22;
    this.head.x = this.face.x * 0.35;
    this.torso.scaleX = INV * (this.facing === 'left' || this.facing === 'right' ? 0.94 : 1);

    let bob = 0;
    let legSwing = 0;
    let armSwing = 0;
    let bodyY = 0;
    let legScale = 1;
    let bodyRot = 0;

    switch (this.pose) {
      case 'walk': {
        this.phase += t * Math.max(4, speed * 0.085);
        const s = Math.sin(this.phase);
        legSwing = s * 0.42;
        armSwing = -s * 0.35;
        bob = rm ? 0 : -Math.abs(Math.cos(this.phase)) * 1.6;
        break;
      }
      case 'stand': {
        this.phase += t * 1.6;
        bob = rm ? 0 : Math.sin(this.phase) * 0.45;
        armSwing = Math.sin(this.phase * 0.5) * 0.03;
        break;
      }
      case 'sit': {
        this.phase += t * 1.2;
        bodyY = 15;
        legScale = 0.5;
        bob = rm ? 0 : Math.sin(this.phase) * 0.3;
        break;
      }
      case 'sitGround': {
        this.phase += t * 1.2;
        bodyY = 25;
        legScale = 0.22;
        bob = rm ? 0 : Math.sin(this.phase) * 0.3;
        break;
      }
      case 'crouch': {
        bodyY = 9;
        legScale = 0.72;
        bodyRot = 0.08;
        break;
      }
      case 'lie':
        break;
    }

    this.bodyRoot.y = bodyY + bob;
    this.bodyRoot.rotation = Phaser.Math.Linear(this.bodyRoot.rotation, bodyRot + this.lean, 0.15);
    this.head.x += this.headShift;
    this.legL.rotation = legSwing;
    this.legR.rotation = -legSwing;
    this.legL.scaleY = this.legR.scaleY = INV * legScale;
    this.legL.y = this.legR.y = RIG.hipY + bodyY * 1;
    if (this.pose === 'sit' || this.pose === 'sitGround') {
      // knees forward: splay feet a touch
      this.legL.rotation = 0.12;
      this.legR.rotation = -0.12;
    }
    this.shadow.setScale(this.pose === 'lie' ? 1.8 : 1, 1);

    const restL = 0.08 + armSwing;
    const restR = -0.08 - armSwing;
    this.armL.rotation = this.armOverride.L ?? restL;
    this.armR.rotation = this.armOverride.R ?? restR;
    this.armL.scaleY = INV * this.armStretch.L;
    this.armR.scaleY = INV * this.armStretch.R;
    this.head.rotation = Phaser.Math.Linear(this.head.rotation, this.headTilt, 0.12);
  }

  /** sun/moon-driven shadow: offset, stretch and darkness */
  setShadow(dx: number, stretch: number, alpha: number) {
    this.shadow.x = dx * 0.5;
    this.shadow.scaleX = stretch * (this.pose === 'lie' ? 1.8 : 1);
    this.shadow.fillAlpha = alpha * 1.6;
  }

  /** world-space shoulder point for an arm, accounting for body offset & scale */
  shoulderLocal(side: 'L' | 'R') {
    const arm = side === 'L' ? this.armL : this.armR;
    return { x: arm.x * this.scaleX, y: (arm.y + this.bodyRoot.y) * this.scaleY };
  }
}
