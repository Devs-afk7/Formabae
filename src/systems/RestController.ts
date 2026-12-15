import Phaser from 'phaser';
import type { WorldScene } from '../scenes/WorldScene';
import { session } from '../core/Session';
import { restSpotProblem, findRestSpot, REST_PROBLEM_TEXT, type RestKind } from '../world/Rest';
import { ui } from '../ui/Hud';
import { audio } from '../audio/AudioManager';
import { TEX } from '../render/palette';
import { CHAIR_TALKS, GENERIC_TALKS, type Talk } from '../data/chairTalks';
import { evalCondition, type Conversation } from '../core/Dialogue';
import { phaseOf } from '../core/WorldClock';
import { getAnimal } from '../data/animals';

const INV = 1 / TEX;
const SMALL = new Set(['maineCoon', 'puppy', 'axolotl', 'redPanda', 'otter', 'fennec', 'hedgehog', 'bunny']);

function lines2conv(id: string, lines: Talk['lines']): Conversation {
  const nodes: Conversation['nodes'] = {};
  lines.forEach((l, i) => (nodes[`n${i}`] = { speaker: l.speaker, text: l.text, expr: l.expr, next: i < lines.length - 1 ? `n${i + 1}` : undefined }));
  return { id, start: 'n0', nodes };
}

/** Picks the next unheard chair talk for this place/time/progress. */
export function pickTalk(): { id: string; lines: Talk['lines'] } {
  const st = session.state;
  const t = CHAIR_TALKS.find((x) => !st.story.flags[`talk:${x.id}`] && evalCondition(x.when, st));
  if (t) return t;
  const n = ((st.story.flags.genericTalk as number) || 0) % GENERIC_TALKS.length;
  st.story.flags.genericTalk = n + 1;
  return { id: `generic${n}`, lines: GENERIC_TALKS[n] };
}

/**
 * Folding chairs: choose a spot (with live validity), unfold, sit together,
 * and enjoy small moments. Chairs stay where they are until packed (or the
 * couple leave the region, when Neilu packs them automatically).
 */
export class RestController {
  placing: RestKind | null = null;
  private ghost?: Phaser.GameObjects.Image;
  private chairs?: Phaser.GameObjects.Image;
  private chairsFront?: Phaser.GameObjects.Image;
  private tucked: Phaser.GameObjects.Image[] = [];
  private valid = false;
  sitting = false;
  private leaning = false;

  constructor(private scene: WorldScene) {
    const st = session.state;
    if (st.chairs && st.chairs.regionId === scene.region.id) this.spawnChairs(st.chairs.x, st.chairs.y, false);
    scene.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.placing && this.ghost) this.ghost.setPosition(p.worldX, p.worldY);
    });
    scene.input.keyboard?.on('keydown-ESC', () => this.placing && this.cancel());
    ui.placement.onConfirm = () => void this.confirm();
    ui.placement.onCancel = () => this.cancel();
  }

  /** what the bag should offer for a tool right now */
  toolAction(use: string): string | null {
    const st = session.state;
    if (use === 'chairs') {
      if (st.chairs && st.chairs.regionId === this.scene.region.id) return 'Pack up the chairs';
      if ((st.inventory.foldingChairs ?? 0) > 0) return 'Set up the chairs';
      return null;
    }
    return null;
  }

  useTool(use: string) {
    if (use !== 'chairs') return;
    const st = session.state;
    if (st.chairs && st.chairs.regionId === this.scene.region.id) void this.pack();
    else this.startPlacing('chairs');
  }

  startPlacing(kind: RestKind) {
    const sc = this.scene;
    if (sc.region.outdoor === false) {
      ui.toast(REST_PROBLEM_TEXT.indoors);
      return;
    }
    sc.controller.stop();
    this.placing = kind;
    const near = findRestSpot(sc.region, sc.pair.x + 70, sc.pair.y + 50, kind) ?? { x: sc.pair.x, y: sc.pair.y + 60 };
    this.ghost = sc.add.image(near.x, near.y, 'chairs').setOrigin(0.5, 1).setScale(INV).setAlpha(0.65).setDepth(8300);
    ui.placement.show('Put them here');
    this.updateGhost();
  }

  /** called by the scene for taps while placing; returns true if consumed */
  handleTap(x: number, y: number) {
    if (!this.placing || !this.ghost) return false;
    this.ghost.setPosition(x, y);
    this.updateGhost();
    return true;
  }

  updateGhost() {
    if (!this.placing || !this.ghost) return;
    const prob = restSpotProblem(this.scene.region, this.ghost.x, this.ghost.y, this.placing);
    this.valid = !prob;
    this.ghost.setTint(prob ? 0xf0a090 : 0xffffff);
    ui.placement.set(prob ? REST_PROBLEM_TEXT[prob] : 'A good spot. Tap elsewhere to move them.', !prob);
  }

  cancel() {
    this.placing = null;
    this.ghost?.destroy();
    this.ghost = undefined;
    ui.placement.hide();
  }

  private async confirm() {
    if (!this.placing || !this.ghost || !this.valid) return;
    const { x, y } = this.ghost;
    this.cancel();
    const st = session.state;
    st.chairs = { regionId: this.scene.region.id, x: Math.round(x), y: Math.round(y) };
    st.inventory.foldingChairs = 0;
    st.story.flags.usedChairs = true;
    st.story.flags[`chairsAt:${this.scene.region.id}`] = true;
    this.spawnChairs(x, y, true);
    session.saveNow();
    await this.sitDown();
  }

  private spawnChairs(x: number, y: number, animate: boolean) {
    const sc = this.scene;
    this.chairs = sc.add.image(x, y, 'chairs').setOrigin(0.5, 1).setScale(animate ? 0 : INV, INV).setDepth(y - 1);
    this.chairsFront = sc.add.image(x, y, 'chairsFront').setOrigin(0.5, 1).setScale(animate ? 0 : INV, INV).setDepth(y + 3);
    this.tucked = sc.clearScatter(x, y - 4, 52, 22);
    if (animate) {
      audio.tap();
      sc.tweens.add({ targets: [this.chairs, this.chairsFront], scaleX: INV, duration: session.state.settings.reducedMotion ? 1 : 450, ease: 'Back.easeOut' });
    }
    sc.interactions.add({ id: 'our_chairs', x, y: y + 4, label: 'Sit together', radius: 80, sprite: this.chairs });
  }

  async sitDown() {
    const sc = this.scene;
    const st = session.state;
    if (!st.chairs || !this.chairs) return;
    const cx = st.chairs.x, cy = st.chairs.y;
    // walk over, then sit
    await new Promise<void>((resolve) => sc.controller.walkTo(cx, cy + 3, resolve));
    sc.cutscene = true;
    this.sitting = true;
    const pair = sc.pair;
    pair.setPosition(cx, cy + 1);
    pair.setFacing('down');
    pair.setPose('sit');
    pair.holdingHands = false;
    pair.cosmica.setExpression('smile');
    pair.neilu.setExpression('smile');
    if (sc.companion) {
      sc.companion.scripted = true;
      const r = sc.companion.rig;
      r.setPosition(cx + 52, cy + 22).setPose('sit').setFacingRight(false);
    }
    st.story.flags.satTogether = ((st.story.flags.satTogether as number) || 0) + 1;
    await this.menuLoop();
  }

  private async menuLoop() {
    const sc = this.scene;
    const pair = sc.pair;
    const comp = getAnimal(session.state.companion.id);
    for (;;) {
      const opts = [
        { id: 'hands', label: pair.holdingHands ? 'Let go (for now)' : 'Hold hands' },
        { id: 'lean', label: this.leaning ? 'Sit up' : 'Rest your head on his shoulder' },
        { id: 'view', label: 'Look at the view' },
        { id: 'wildlife', label: 'Watch for little creatures' },
        { id: 'talk', label: 'Talk' },
        { id: 'silence', label: 'Just be quiet together' },
        ...(comp ? [{ id: 'companion', label: `Call ${comp.name} over` }] : []),
        { id: 'stand', label: 'Stand up' },
        { id: 'pack', label: 'Pack up the chairs' },
      ];
      const choice = await ui.menu.ask('Sitting together', opts);
      if (choice === 'stand' || choice === 'pack') {
        this.standUp();
        if (choice === 'pack') await this.pack();
        return;
      }
      await this.act(choice);
    }
  }

  private async act(choice: string) {
    const sc = this.scene;
    const pair = sc.pair;
    const { cosmica, neilu } = pair;
    const st = session.state;
    switch (choice) {
      case 'hands':
        pair.holdingHands = !pair.holdingHands;
        if (pair.holdingHands) {
          neilu.setExpression('blush');
          cosmica.setExpression('smile');
        }
        break;
      case 'lean':
        this.leaning = !this.leaning;
        cosmica.headTilt = this.leaning ? 0.38 : 0;
        cosmica.lean = this.leaning ? 0.16 : 0;
        cosmica.headShift = this.leaning ? 4 : 0;
        neilu.headTilt = this.leaning ? -0.1 : 0;
        neilu.lean = this.leaning ? -0.03 : 0;
        cosmica.setExpression(this.leaning ? 'sleepy' : 'smile');
        neilu.setExpression(this.leaning ? 'blush' : 'smile');
        if (this.leaning) st.story.flags.leanedOnShoulder = true;
        break;
      case 'view': {
        pair.setFacing('up');
        const cam = sc.cameras.main;
        cam.setFollowOffset(0, 170);
        const ph = phaseOf(st.world.hour);
        const text =
          ph === 'night' ? 'The sky is crowded with stars. Somewhere, two of them seem very close together.'
          : ph === 'golden' || ph === 'sunset' ? 'Everything turns gold, then rose, then a colour there isn\'t a word for.'
          : ph === 'dawn' ? 'The first light comes up pink behind the hills, slow as a yawn.'
          : sc.region.id === 'mistfalls' ? 'The waterfall throws up rainbows in its mist. The mountains look painted on.'
          : sc.region.id === 'wildwood' ? 'Light moves through the leaves like water. Somewhere, a woodpecker is busy.'
          : 'The wind moves through the field in long, slow waves.';
        await sc.director.say(lines2conv('view', [{ speaker: 'narration', text }]));
        cam.setFollowOffset(0, 40);
        pair.setFacing('down');
        st.story.flags.watchedView = true;
        break;
      }
      case 'wildlife':
        await this.watchCreatures();
        break;
      case 'talk': {
        const t = pickTalk();
        st.story.flags[`talk:${t.id}`] = true;
        await sc.director.say(lines2conv(`talk_${t.id}`, t.lines));
        cosmica.setExpression('smile');
        neilu.setExpression('smile');
        break;
      }
      case 'silence':
        await this.silence();
        break;
      case 'companion':
        await this.callCompanion();
        break;
    }
    session.markDirty();
  }

  private async watchCreatures() {
    const sc = this.scene;
    const night = sc.lighting.current.stars > 0.5;
    const n = 6;
    const sprites: Phaser.GameObjects.Image[] = [];
    for (let i = 0; i < n; i++) {
      const s = sc.add.image(sc.pair.x + (Math.random() - 0.5) * 260, sc.pair.y - 60 - Math.random() * 80, night ? 'firefly' : 'butterfly')
        .setScale(INV * (night ? 1.4 : 1.2)).setDepth(8200).setTint(night ? 0xfff4c0 : [0xf2d48f, 0xe9b8a8, 0xc9d6e3, 0xffffff][i % 4]);
      if (night) s.setBlendMode(Phaser.BlendModes.ADD);
      sprites.push(s);
      sc.tweens.add({ targets: s, x: s.x + (Math.random() - 0.5) * 120, y: s.y + (Math.random() - 0.5) * 60, duration: 1800 + Math.random() * 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      if (!night) sc.tweens.add({ targets: s, scaleX: INV * 0.3, duration: 120, yoyo: true, repeat: -1 });
    }
    const comp = getAnimal(session.state.companion.id);
    const text = night
      ? 'Fireflies rise out of the grass, one, then ten, then too many to count. Neilu tries to count anyway.'
      : 'Butterflies find them: a yellow one, a pink one, and a pale blue one that lands on Neilu\'s nose. He goes completely cross-eyed.';
    await sc.director.say(lines2conv('creatures', [
      { speaker: 'narration', text },
      ...(comp ? [{ speaker: 'companion' as const, text: `${comp.name} watches them too, very still, very seriously.` }] : []),
      { speaker: 'cosmica', text: night ? 'It\'s like the stars came down to see us.' : 'Don\'t move. It likes you.', expr: 'happy' },
    ]));
    for (const s of sprites) sc.tweens.add({ targets: s, alpha: 0, duration: 800, onComplete: () => s.destroy() });
    session.state.story.flags.watchedCreatures = true;
  }

  private silence(): Promise<void> {
    const sc = this.scene;
    ui.setCinematic(true);
    sc.pair.holdingHands = true;
    sc.pair.cosmica.setExpression('sleepy');
    sc.pair.neilu.setExpression('smile');
    ui.toast('Tap anywhere when you\'re ready.', 2600);
    return new Promise((resolve) => {
      const done = () => {
        window.removeEventListener('pointerdown', done, true);
        window.removeEventListener('keydown', done, true);
        ui.setCinematic(false);
        sc.pair.cosmica.setExpression('smile');
        session.state.story.flags.quietTogether = true;
        resolve();
      };
      window.setTimeout(() => {
        window.addEventListener('pointerdown', done, true);
        window.addEventListener('keydown', done, true);
      }, 600);
    });
  }

  private async callCompanion() {
    const sc = this.scene;
    const comp = sc.companion;
    const def = getAnimal(session.state.companion.id);
    if (!comp || !def) return;
    const r = comp.rig;
    const small = SMALL.has(def.species);
    const to = small ? { x: sc.pair.x - 20, y: sc.pair.y + 4 } : { x: sc.pair.x + 6, y: sc.pair.y + 26 };
    r.setPose('walk');
    await sc.director.tween({ targets: r, x: to.x, y: to.y, duration: 600 });
    r.setPose('sit');
    r.setDepth(sc.pair.y + 2);
    void r.play('pet');
    await sc.director.say(lines2conv('comp_sit', [
      { speaker: 'companion', text: small ? `${def.name} climbs into Cosmica\'s lap, turns around three times, and settles.` : `${def.name} lies down across both their feet like a warm, living blanket.` },
      { speaker: 'neilu', text: small ? 'I\'m not jealous. I\'m a little jealous.' : 'My feet have never been happier.', expr: small ? 'pout' : 'happy' },
    ]));
    session.state.companion.bond += 1;
  }

  private standUp() {
    const sc = this.scene;
    const pair = sc.pair;
    this.sitting = false;
    this.leaning = false;
    pair.cosmica.headTilt = 0;
    pair.neilu.headTilt = 0;
    pair.cosmica.lean = pair.neilu.lean = 0;
    pair.cosmica.headShift = 0;
    pair.cosmica.x = -pair.spacing;
    pair.neilu.x = pair.spacing;
    pair.holdingHands = true;
    pair.setPose('stand');
    pair.setPosition(pair.x, pair.y + 26);
    sc.cameras.main.setFollowOffset(0, 40);
    if (sc.companion) sc.companion.scripted = false;
    sc.cutscene = false;
  }

  async pack() {
    const sc = this.scene;
    const st = session.state;
    if (this.chairs) {
      const c = this.chairs;
      sc.interactions.remove('our_chairs');
      await sc.director.tween({ targets: [c, this.chairsFront], scaleX: 0, duration: 350, ease: 'Back.easeIn' });
      c.destroy();
      this.chairsFront?.destroy();
      this.tucked.forEach((t) => t.setVisible(true));
      this.tucked = [];
      this.chairs = undefined;
      this.chairsFront = undefined;
    }
    st.chairs = null;
    st.inventory.foldingChairs = 1;
    ui.toast('Neilu folds the chairs and tucks them under his arm.', 2600);
    session.saveNow();
  }

  /** Leaving the region: chairs come along automatically. */
  autoPack() {
    const st = session.state;
    if (st.chairs) {
      st.chairs = null;
      st.inventory.foldingChairs = 1;
    }
  }
}
