import Phaser from 'phaser';
import { CONSTELLATIONS, WISHES, type Constellation } from '../data/constellations';
import { session } from '../core/Session';
import { ui } from '../ui/Hud';
import { audio } from '../audio/AudioManager';
import { getAnimal } from '../data/animals';
import type { Conversation } from '../core/Dialogue';
import { TEX } from '../render/palette';
import { mulberry32 } from '../core/rng';

const INV = 1 / TEX;

function conv(id: string, lines: { speaker: 'cosmica' | 'neilu' | 'narration' | 'companion'; text: string; expr?: string }[]): Conversation {
  const nodes: Conversation['nodes'] = {};
  lines.forEach((l, i) => (nodes[`n${i}`] = { ...l, next: i < lines.length - 1 ? `n${i + 1}` : undefined }));
  return { id, start: 'n0', nodes };
}

/**
 * Lying on the blanket, looking up. A full-screen night sky: Milky Way,
 * twinkling stars, a moon, shooting stars to wish on, and constellations
 * to discover by tapping their stars. No timers, no scores.
 */
export class StarsScene extends Phaser.Scene {
  private onDone: () => void = () => {};
  private found = new Set<string>();
  private tapped = new Map<string, Set<number>>();
  private starSprites = new Map<string, Phaser.GameObjects.Image[]>();
  private lines!: Phaser.GameObjects.Graphics;
  private exitBtn?: HTMLButtonElement;
  private talking = false;
  private shootingTimer?: Phaser.Time.TimerEvent;

  constructor() {
    super('stars');
  }

  init(data: { onDone: () => void; companion: string | null }) {
    this.onDone = data.onDone;
    this.found = new Set(CONSTELLATIONS.filter((c) => session.state.story.flags[`const:${c.id}`]).map((c) => c.id));
    this.tapped = new Map();
    this.starSprites = new Map();
  }

  create() {
    const { width: W, height: H } = this.scale;
    const rm = session.state.settings.reducedMotion;
    this.cameras.main.fadeIn(rm ? 1 : 1200, 5, 10, 25);
    const sky = this.add.graphics();
    sky.fillGradientStyle(0x060b1c, 0x060b1c, 0x1b2648, 0x24305a, 1);
    sky.fillRect(0, 0, W, H);

    // milky way: a soft diagonal band of glow + dense faint stars
    const rng = mulberry32(42);
    for (let i = 0; i < 40; i++) {
      const t = rng();
      const x = t * W, y = H * 0.75 - t * H * 0.6 + (rng() - 0.5) * 80;
      this.add.image(x, y, 'softGlow').setScale(2 + rng() * 3, 1 + rng()).setAlpha(0.05 + rng() * 0.05).setTint(0xc9d6f0).setRotation(-0.5);
    }
    for (let i = 0; i < 520; i++) {
      const band = rng() < 0.45;
      const t = rng();
      const x = band ? t * W : rng() * W;
      const y = band ? H * 0.75 - t * H * 0.6 + (rng() - 0.5) * 90 : rng() * H * 0.85;
      const s = this.add.image(x, y, 'star').setScale(INV * (0.12 + rng() * 0.3)).setAlpha(0.35 + rng() * 0.5);
      if (!rm && rng() < 0.35) this.tweens.add({ targets: s, alpha: 0.15, duration: 900 + rng() * 2200, yoyo: true, repeat: -1, delay: rng() * 2000 });
    }
    this.add.image(W * 0.9, H * 0.12, 'moon').setScale(INV * 1.6).setAlpha(0.95);

    // constellations
    this.lines = this.add.graphics();
    for (const c of CONSTELLATIONS) this.placeConstellation(c, W, H);
    this.redrawLines();

    // horizon silhouette with the two of them lying on the blanket, and the companion
    const g = this.add.graphics();
    g.fillStyle(0x0a1020, 1);
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) g.lineTo(x, H * 0.86 + Math.sin(x * 0.006) * 14);
    g.lineTo(W, H);
    g.closePath();
    g.fillPath();
    // lily silhouettes on the hill
    for (let i = 0; i < 40; i++) {
      const x = rng() * W, y = H * 0.86 + Math.sin(x * 0.006) * 14;
      g.fillRect(x, y - 14, 1.4, 14);
      g.fillEllipse(x + 2, y - 15, 6, 4);
    }
    // the two of them, lying back, heads together; moonlight rims the edges
    const k = Math.min(2.2, Math.max(1.4, W / 600));
    const cx = W / 2, cy = H * 0.885;
    const comp = getAnimal(session.state.companion.id);
    const shapes = (grow: number) => {
      g.fillCircle(cx - 20 * k, cy, 15 * k + grow); // Cosmica's head
      g.fillEllipse(cx - 44 * k, cy + 6 * k, 46 * k + grow * 2, 18 * k + grow * 2); // her hair spread out
      g.fillCircle(cx + 16 * k, cy - 2 * k, 15 * k + grow); // Neilu's head
      for (let i = 0; i < 7; i++) g.fillCircle(cx + (6 + i * 3.6) * k, cy + (-14 + Math.sin(i * 1.3) * 2) * k, 4.6 * k + grow); // curls
      g.fillEllipse(cx - 2 * k, cy + 24 * k, 130 * k + grow * 2, 30 * k + grow * 2); // shoulders under the blanket
      if (comp) {
        g.fillEllipse(cx + 92 * k, cy + 12 * k, comp.look.body.w * 0.9 * k + grow * 2, comp.look.body.h * 0.8 * k + grow * 2);
        g.fillCircle(cx + 78 * k, cy - 2 * k, comp.look.head.r * 0.9 * k + grow);
      }
    };
    g.fillStyle(0x3a4a78, 0.8);
    shapes(2);
    g.fillStyle(0x070c18, 1);
    shapes(0);

    // a gentle hint and an exit
    this.exitBtn = document.createElement('button');
    this.exitBtn.className = 'stars-exit';
    this.exitBtn.textContent = 'Sit back up';
    this.exitBtn.onclick = () => this.finish();
    document.getElementById('ui-root')!.append(this.exitBtn);
    ui.setCinematic(true);
    if (this.found.size < CONSTELLATIONS.length) ui.toast('Tap the brightest stars to find their shapes.', 3600);

    this.shootingTimer = this.time.addEvent({ delay: 7000, loop: true, callback: () => this.shootingStar() });
    this.time.delayedCall(1500, () => void this.opening(comp?.name));
    this.events.once('shutdown', () => {
      this.exitBtn?.remove();
      this.shootingTimer?.remove();
    });
  }

  private async opening(compName?: string) {
    if (session.state.story.flags.stargazeIntro) return;
    session.state.story.flags.stargazeIntro = true;
    await this.say(conv('stars_intro', [
      { speaker: 'neilu', text: 'Okay. Lie down. Look up. Don\'t say anything for one second.', expr: 'smile' },
      { speaker: 'narration', text: 'The sky is so full of stars it looks like someone spilled them.' },
      ...(compName ? [{ speaker: 'companion' as const, text: `${compName} curls up against them and sighs, very content.` }] : []),
      { speaker: 'cosmica', text: '…Oh.', expr: 'surprised' },
      { speaker: 'neilu', text: 'Yeah.', expr: 'blush' },
    ]));
  }

  private placeConstellation(c: Constellation, W: number, H: number) {
    const sprites: Phaser.GameObjects.Image[] = [];
    const found = this.found.has(c.id);
    c.stars.forEach(([nx, ny], i) => {
      const x = 40 + nx * (W - 80), y = 30 + ny * (H * 0.78);
      const s = this.add.image(x, y, 'star').setScale(INV * (c.id === 'twoLanterns' ? 1.1 : 0.75)).setAlpha(0.95)
        .setTint(c.id === 'twoLanterns' ? 0xffe2a8 : 0xffffff)
        .setInteractive(new Phaser.Geom.Circle(24, 24, 44), Phaser.Geom.Circle.Contains);
      if (!session.state.settings.reducedMotion) this.tweens.add({ targets: s, scale: s.scale * 1.15, duration: 1400 + i * 90, yoyo: true, repeat: -1 });
      s.on('pointerdown', () => this.tapStar(c, i));
      if (found) s.setTint(0xfff0c0);
      sprites.push(s);
    });
    this.starSprites.set(c.id, sprites);
  }

  private tapStar(c: Constellation, i: number) {
    if (this.found.has(c.id) || this.talking) return;
    const set = this.tapped.get(c.id) ?? new Set<number>();
    set.add(i);
    this.tapped.set(c.id, set);
    const s = this.starSprites.get(c.id)![i];
    s.setTint(0xfff0c0);
    audio.tap();
    const ring = this.add.circle(s.x, s.y, 10).setStrokeStyle(1.2, 0xfff0c0, 0.9);
    this.tweens.add({ targets: ring, scale: 2.2, alpha: 0, duration: 700, onComplete: () => ring.destroy() });
    if (set.size === c.stars.length) void this.discover(c);
  }

  private async discover(c: Constellation) {
    this.found.add(c.id);
    session.state.story.flags[`const:${c.id}`] = true;
    this.redrawLines(c.id);
    audio.chime();
    await this.say(conv(`const_${c.id}`, [{ speaker: 'narration', text: `${c.name}. ${c.story}` }, ...c.lines2]));
    if (this.found.size === CONSTELLATIONS.length && !session.state.story.flags.allConstellations) {
      session.state.story.flags.allConstellations = true;
      await this.say(conv('const_all', [
        { speaker: 'cosmica', text: 'We found all of them.', expr: 'happy' },
        { speaker: 'neilu', text: 'You found all of them. I found Orion. And you.', expr: 'blush' },
      ]));
    }
    session.saveNow();
  }

  private redrawLines(animateId?: string) {
    const g = this.lines;
    g.clear();
    const { width: W, height: H } = this.scale;
    for (const c of CONSTELLATIONS) {
      if (!this.found.has(c.id)) continue;
      g.lineStyle(c.id === 'twoLanterns' ? 2 : 1.2, c.id === 'twoLanterns' ? 0xffd98a : 0xcfdcff, c.id === animateId ? 0.9 : 0.55);
      for (const [a, b] of c.lines) {
        const [ax, ay] = c.stars[a], [bx, by] = c.stars[b];
        g.lineBetween(40 + ax * (W - 80), 30 + ay * (H * 0.78), 40 + bx * (W - 80), 30 + by * (H * 0.78));
      }
    }
  }

  private shootingStar() {
    if (this.talking) return;
    const { width: W, height: H } = this.scale;
    const x0 = W * (0.1 + Math.random() * 0.6), y0 = H * (0.05 + Math.random() * 0.25);
    const s = this.add.image(x0, y0, 'star').setScale(INV * 0.9).setTint(0xfff6dd)
      .setInteractive(new Phaser.Geom.Circle(24, 24, 90), Phaser.Geom.Circle.Contains);
    const trail = this.add.rectangle(x0, y0, 90, 1.6, 0xfff6dd, 0.6).setOrigin(1, 0.5).setRotation(0.45);
    let wished = false;
    s.on('pointerdown', () => {
      if (wished) return;
      wished = true;
      void this.wish();
    });
    this.tweens.add({
      targets: [s, trail], x: x0 + 360, y: y0 + 170, alpha: 0, duration: session.state.settings.reducedMotion ? 2600 : 1600, ease: 'Quad.easeIn',
      onComplete: () => {
        s.destroy();
        trail.destroy();
      },
    });
  }

  private async wish() {
    const st = session.state;
    const n = (st.story.flags.wishes as number) || 0;
    st.story.flags.wishes = n + 1;
    audio.chime();
    await this.say(conv(`wish${n}`, WISHES[n % WISHES.length]));
  }

  private async say(c: Conversation) {
    this.talking = true;
    await ui.playConversation(c);
    this.talking = false;
  }

  private finish() {
    ui.setCinematic(false);
    this.cameras.main.fadeOut(session.state.settings.reducedMotion ? 1 : 600, 5, 10, 25);
    this.time.delayedCall(session.state.settings.reducedMotion ? 10 : 620, () => {
      const done = this.onDone;
      this.scene.stop();
      done();
    });
  }
}
