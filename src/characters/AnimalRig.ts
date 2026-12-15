import Phaser from 'phaser';
import type { AnimalDef } from '../data/animals';
import { akey, headSize, tailSize, type AnimalExpression } from '../render/animalArt';
import { TEX } from '../render/palette';

const INV = 1 / TEX;
export type AnimalPose = 'stand' | 'walk' | 'sit' | 'sleep';

/**
 * Puppet for one animal. Side-view body that flips to face its travel
 * direction, front-facing head with swappable expression faces, wagging
 * tail, swinging legs. Special-action animations return promises.
 */
export class AnimalRig extends Phaser.GameObjects.Container {
  readonly def: AnimalDef;
  private inner: Phaser.GameObjects.Container;
  private torso: Phaser.GameObjects.Image;
  private legs: Phaser.GameObjects.Image[] = [];
  private tail: Phaser.GameObjects.Image;
  private head: Phaser.GameObjects.Container;
  private face: Phaser.GameObjects.Image;
  private shadow: Phaser.GameObjects.Ellipse;
  private bubble?: Phaser.GameObjects.Image;
  private sleepZ?: Phaser.GameObjects.Text;
  pose: AnimalPose = 'stand';
  expression: AnimalExpression = 'neutral';
  facingRight = true;
  private phase = Math.random() * 10;
  private blinkT = 2 + Math.random() * 3;
  private blinking = 0;
  private wagBoost = 0;
  private busy = false;
  reducedMotion = false;
  private baseBodyY: number;
  /** how high the head sits over the body top */
  private headBaseY: number;

  constructor(scene: Phaser.Scene, x: number, y: number, def: AnimalDef) {
    super(scene, x, y);
    this.def = def;
    const L = def.look;
    const legLen = L.bubble ? 0 : L.legs.len;
    const bw = L.body.w, bh = L.body.h;
    this.baseBodyY = -legLen - bh / 2 + 3 - (L.bubble ? 22 : 0);
    this.shadow = scene.add.ellipse(0, 0, bw * 0.9, 8, 0x1f3326, 0.2);
    this.inner = scene.add.container(0, 0);

    const legX = [-bw / 2 + 8, bw / 2 - 9];
    const back: Phaser.GameObjects.Image[] = [];
    const front: Phaser.GameObjects.Image[] = [];
    if (!L.bubble) {
      for (const lx of legX) {
        const b = scene.add.image(lx + 4, this.baseBodyY + bh * 0.28, akey(def, 'leg')).setOrigin(0.5, 0).setScale(INV).setTint(0xcfc8bb);
        const f = scene.add.image(lx, this.baseBodyY + bh * 0.3, akey(def, 'leg')).setOrigin(0.5, 0).setScale(INV);
        back.push(b);
        front.push(f);
      }
    }
    this.legs = [...back, ...front];
    const ts = tailSize(def);
    this.tail = scene.add.image(-bw / 2 + 4, this.baseBodyY - bh * 0.15, akey(def, 'tail')).setOrigin(ts.ox / ts.W, ts.oy / ts.H).setScale(INV);
    this.torso = scene.add.image(0, this.baseBodyY, akey(def, 'body')).setScale(INV);
    const hs = headSize(def);
    const headImg = scene.add.image(0, 0, akey(def, 'head')).setOrigin(hs.cx / hs.W, hs.cy / hs.H).setScale(INV);
    this.face = scene.add.image(0, 0, akey(def, 'face_neutral')).setOrigin(hs.cx / hs.W, hs.cy / hs.H).setScale(INV);
    this.headBaseY = this.baseBodyY - bh * 0.42;
    this.head = scene.add.container(bw / 2 - L.head.r * 0.35, this.headBaseY, [headImg, this.face]);

    this.inner.add([...back, this.tail, this.torso, ...front, this.head]);
    if (L.bubble) {
      this.bubble = scene.add.image(0, this.baseBodyY + 2, 'waterBubble').setScale(INV * ((bw + 22) / 80)).setAlpha(0.9);
      this.inner.add(this.bubble);
    }
    this.add([this.shadow, this.inner]);
    this.setSize(bw + 20, legLen + bh + 30);
    scene.add.existing(this);
  }

  setExpression(e: AnimalExpression) {
    this.expression = e;
    this.refreshFace();
    return this;
  }

  private refreshFace() {
    const closed = this.blinking > 0 && (this.expression === 'neutral' || this.expression === 'curious');
    const e = this.pose === 'sleep' ? 'blink' : closed ? 'blink' : this.expression;
    this.face.setTexture(akey(this.def, `face_${e}`));
  }

  setFacingRight(right: boolean) {
    if (this.busy || right === this.facingRight) return this;
    this.facingRight = right;
    this.inner.scaleX = right ? 1 : -1;
    // the head always faces the viewer, so cancel the parent's mirror
    this.head.scaleX = right ? 1 : -1;
    return this;
  }

  setPose(p: AnimalPose) {
    if (p === this.pose) return this;
    this.pose = p;
    if (p === 'sleep') {
      if (!this.sleepZ) {
        this.sleepZ = this.scene.add.text(0, 0, 'z', { fontFamily: 'Fraunces, serif', fontSize: '14px', color: '#f4efe1', fontStyle: 'italic' })
          .setOrigin(0.5).setAlpha(0.8);
        this.add(this.sleepZ);
      }
      this.sleepZ.setVisible(true);
    } else this.sleepZ?.setVisible(false);
    this.refreshFace();
    return this;
  }

  /** a short burst of extra tail wagging */
  wag(seconds = 1.5) {
    this.wagBoost = seconds;
  }

  get isBusy() {
    return this.busy;
  }

  tick(dt: number, speed: number) {
    const t = dt / 1000;
    const rm = this.reducedMotion;
    this.blinkT -= t;
    if (this.blinkT <= 0 && this.blinking <= 0) {
      this.blinking = 0.14;
      this.blinkT = 2.2 + Math.random() * 3.5;
      this.refreshFace();
    } else if (this.blinking > 0) {
      this.blinking -= t;
      if (this.blinking <= 0) this.refreshFace();
    }
    if (this.wagBoost > 0) this.wagBoost -= t;

    const L = this.def.look;
    const moving = this.pose === 'walk' && speed > 1;
    this.phase += t * (moving ? Math.max(6, speed * 0.12) : 1.8);
    const s = Math.sin(this.phase);
    const wagSpeed = this.wagBoost > 0 ? 16 : moving ? 6 : 2.2;
    const wagAmp = this.wagBoost > 0 ? 0.45 : 0.16;
    this.tail.rotation = Math.sin(this.phase * (wagSpeed / 2)) * (rm ? wagAmp * 0.4 : wagAmp);

    let bodyY = this.baseBodyY;
    let bodyRot = 0;
    let headY = this.headBaseY;
    let legScale = 1;
    if (L.bubble) {
      bodyY += rm ? 0 : Math.sin(this.phase * 0.8) * 2.5;
      headY += rm ? 0 : Math.sin(this.phase * 0.8) * 2.5;
      if (this.bubble) this.bubble.y = this.baseBodyY + 2 + (rm ? 0 : Math.sin(this.phase * 0.8) * 2.5);
    } else if (this.pose === 'walk') {
      const bob = rm ? 0 : Math.abs(Math.cos(this.phase)) * 1.4;
      bodyY -= bob;
      headY -= bob;
      this.legs.forEach((l, i) => (l.rotation = (i % 2 ? 1 : -1) * s * 0.5 * (i < 2 ? -1 : 1)));
    } else if (this.pose === 'sit') {
      bodyY += L.legs.len * 0.45;
      headY += L.legs.len * 0.3;
      bodyRot = -0.22;
      legScale = 0.5;
      this.legs.forEach((l) => (l.rotation = 0));
    } else if (this.pose === 'sleep') {
      bodyY += L.legs.len * 0.85;
      headY += L.legs.len * 0.85 + 3;
      legScale = 0.15;
      this.legs.forEach((l) => (l.rotation = 0));
      if (this.sleepZ) {
        const k = (this.phase * 0.25) % 1;
        this.sleepZ.setPosition(L.body.w * 0.3 + k * 8, headY - 18 - k * 14).setAlpha(rm ? 0.7 : 1 - k);
      }
    } else {
      this.legs.forEach((l) => (l.rotation = 0));
      if (!rm) bodyY += Math.sin(this.phase) * 0.5;
    }
    if (!this.busy) {
      this.torso.y = bodyY;
      this.torso.rotation = bodyRot;
      this.head.y = headY;
      this.tail.y = bodyY - L.body.h * 0.15;
      this.legs.forEach((l) => (l.scaleY = INV * legScale));
      if (this.pose !== 'walk' && !rm) this.head.rotation = Math.sin(this.phase * 0.35) * 0.06;
    }
    this.shadow.setScale(this.pose === 'sleep' ? 1.15 : 1, 1);
  }

  setShadow(dx: number, stretch: number, alpha: number) {
    this.shadow.x = dx * 0.4;
    this.shadow.scaleX = stretch * (this.pose === 'sleep' ? 1.15 : 1);
    this.shadow.fillAlpha = alpha * 1.4;
  }

  /** Spawn little hearts or sparkles above the head. */
  burst(kind: 'heart' | 'sparkle' | 'dirt', n = 4) {
    const sc = this.scene;
    for (let i = 0; i < n; i++) {
      const p = sc.add.image(this.x + (Math.random() - 0.5) * 20, this.y + this.headBaseY - 10, kind)
        .setScale(INV * (0.7 + Math.random() * 0.5)).setDepth(this.depth + 1);
      sc.tweens.add({
        targets: p,
        y: p.y - 26 - Math.random() * 18,
        x: p.x + (Math.random() - 0.5) * 24,
        alpha: 0,
        duration: kind === 'dirt' ? 500 : 1100,
        delay: i * 120,
        onComplete: () => p.destroy(),
      });
    }
  }

  private tw(cfg: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((r) => this.scene.tweens.add({ ...cfg, onComplete: () => r() }));
  }

  /** Play a named action (pet, hop, dig, sniff, ...). */
  async play(anim: string) {
    if (this.busy) return;
    this.busy = true;
    const rm = this.reducedMotion;
    const d = (ms: number) => (rm ? Math.min(ms, 150) : ms);
    const B = this.torso, H = this.head;
    const by = B.y, hy = H.y;
    try {
      switch (anim) {
        case 'pet':
          this.setExpression('love');
          this.wag(2);
          this.burst('heart', 4);
          await this.tw({ targets: [B, H], scaleY: { from: INV * 0.92, to: INV }, duration: d(220), yoyo: true, repeat: 2 });
          break;
        case 'feed':
          this.setExpression('happy');
          for (let i = 0; i < 4; i++) {
            await this.tw({ targets: H, y: hy + 3, duration: d(130), yoyo: true });
          }
          this.burst('sparkle', 3);
          break;
        case 'play':
        case 'hop':
          this.setExpression('happy');
          this.wag(2);
          await this.tw({ targets: this.inner, y: -22, duration: d(220), yoyo: true, ease: 'Quad.easeOut' });
          await this.tw({ targets: this.inner, y: -12, duration: d(160), yoyo: true, ease: 'Quad.easeOut' });
          break;
        case 'spin':
          await this.tw({ targets: this.inner, scaleX: -this.inner.scaleX, duration: d(150), yoyo: true, repeat: 1 });
          break;
        case 'sniff':
          this.setExpression('curious');
          await this.tw({ targets: H, y: hy + 8, rotation: 0.2, duration: d(260) });
          for (let i = 0; i < 3; i++) await this.tw({ targets: H, x: H.x + 2, duration: d(90), yoyo: true });
          await this.tw({ targets: H, y: hy, rotation: 0, duration: d(200) });
          this.wag(1.5);
          break;
        case 'ears':
          this.setExpression('curious');
          await this.tw({ targets: H, rotation: 0.35, duration: d(250) });
          await this.wait(d(500));
          await this.tw({ targets: H, rotation: -0.25, duration: d(300) });
          await this.tw({ targets: H, rotation: 0, duration: d(200) });
          break;
        case 'dig':
          this.setExpression('happy');
          for (let i = 0; i < 6; i++) {
            this.burst('dirt', 2);
            await this.tw({ targets: B, rotation: 0.12, duration: d(70), yoyo: true });
          }
          break;
        case 'stomp':
          for (let i = 0; i < 2; i++) {
            await this.tw({ targets: this.inner, y: -6, duration: d(120), yoyo: true });
            this.scene.cameras.main.shake(rm ? 0 : 120, 0.002);
          }
          break;
        case 'push':
          await this.tw({ targets: this.inner, x: (this.facingRight ? 1 : -1) * 10, duration: d(300), yoyo: true, repeat: 1 });
          break;
        case 'climb':
        case 'climbTree':
          await this.tw({ targets: this.inner, y: -60, duration: d(500), ease: 'Quad.easeOut' });
          this.burst('sparkle', 3);
          await this.wait(d(500));
          await this.tw({ targets: this.inner, y: 0, duration: d(400), ease: 'Bounce.easeOut' });
          break;
        case 'run':
          await this.tw({ targets: this.inner, x: 140, alpha: 0.2, duration: d(450), ease: 'Quad.easeIn' });
          await this.wait(d(500));
          await this.tw({ targets: this.inner, x: 0, alpha: 1, duration: d(450), ease: 'Quad.easeOut' });
          break;
        case 'dive':
          await this.tw({ targets: this.inner, scaleY: 0.2, alpha: 0.2, y: 12, duration: d(400) });
          await this.wait(d(600));
          await this.tw({ targets: this.inner, scaleY: 1, alpha: 1, y: 0, duration: d(400) });
          this.burst('sparkle', 3);
          break;
        case 'squeeze':
          await this.tw({ targets: this.inner, scaleX: this.inner.scaleX * 0.4, scaleY: 0.4, alpha: 0, duration: d(400) });
          await this.wait(d(600));
          await this.tw({ targets: this.inner, scaleX: this.facingRight ? 1 : -1, scaleY: 1, alpha: 1, duration: d(400) });
          break;
        case 'paw':
          this.setExpression('curious');
          await this.tw({ targets: H, rotation: -0.25, duration: d(200), yoyo: true, repeat: 1 });
          this.burst('sparkle', 2);
          break;
        case 'approach':
          await this.tw({ targets: this.inner, x: 24, duration: d(900), yoyo: true, hold: d(700) });
          this.burst('heart', 2);
          break;
        default:
          await this.tw({ targets: this.inner, y: -8, duration: d(150), yoyo: true });
      }
    } finally {
      this.inner.y = 0;
      this.inner.x = 0;
      this.inner.alpha = 1;
      this.inner.scaleY = 1;
      this.inner.scaleX = this.facingRight ? 1 : -1;
      B.rotation = 0;
      H.rotation = 0;
      void by;
      this.busy = false;
      window.setTimeout(() => this.setExpression('neutral'), 900);
    }
  }

  private wait(ms: number) {
    return new Promise<void>((r) => this.scene.time.delayedCall(ms, () => r()));
  }
}
