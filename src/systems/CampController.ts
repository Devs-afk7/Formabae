import Phaser from 'phaser';
import type { WorldScene } from '../scenes/WorldScene';
import { session } from '../core/Session';
import { findRestSpot } from '../world/Rest';
import { ui } from '../ui/Hud';
import { audio } from '../audio/AudioManager';
import { TEX } from '../render/palette';
import { normaliseHour, phaseOf } from '../core/WorldClock';
import { sleepPlan } from '../core/Sky';
import { getAnimal } from '../data/animals';
import { pickTalk } from './RestController';
import type { Conversation, Speaker } from '../core/Dialogue';

const INV = 1 / TEX;

type L = { speaker: Speaker; text: string; expr?: string };
function conv(id: string, lines: L[]): Conversation {
  const nodes: Conversation['nodes'] = {};
  lines.forEach((l, i) => (nodes[`n${i}`] = { speaker: l.speaker, text: l.text, expr: l.expr, next: i < lines.length - 1 ? `n${i + 1}` : undefined }));
  return { id, start: 'n0', nodes };
}

const WAKE_LINES: L[][] = [
  [{ speaker: 'neilu', text: 'Good morning, Heeru.', expr: 'sleepy' }, { speaker: 'cosmica', text: 'You snore.', expr: 'sleepy' }, { speaker: 'neilu', text: 'I hum. Rhythmically. While unconscious.', expr: 'pout' }],
  [{ speaker: 'cosmica', text: 'Morning. Your arm\'s been under my head all night.', expr: 'sleepy' }, { speaker: 'neilu', text: 'I can\'t feel it anymore. Worth it.', expr: 'happy' }],
  [{ speaker: 'neilu', text: 'I dreamed about you.', expr: 'blush' }, { speaker: 'cosmica', text: 'What happened?', expr: 'sleepy' }, { speaker: 'neilu', text: 'You called me stewpid. It was very realistic.', expr: 'happy' }],
  [{ speaker: 'cosmica', text: 'The birds are so loud here.', expr: 'sleepy' }, { speaker: 'neilu', text: 'They\'re saying good morning. In bird.', expr: 'smile' }, { speaker: 'cosmica', text: 'Tell them to say it quieter.', expr: 'pout' }],
];

/**
 * "Set up our little camp": finds a good nearby spot, unpacks a tent,
 * blanket and lantern, then offers sitting, stargazing, playing with the
 * companion, sleeping till morning, or packing up. Camp persists per region.
 */
export class CampController {
  private parts: Phaser.GameObjects.Image[] = [];
  private glow?: Phaser.GameObjects.Image;
  private blanketTop?: Phaser.GameObjects.Image;
  private tucked: Phaser.GameObjects.Image[] = [];
  busy = false;

  constructor(private scene: WorldScene) {
    const st = session.state;
    if (st.camp && st.camp.regionId === scene.region.id) this.build(st.camp.x, st.camp.y, false);
  }

  get here() {
    const c = session.state.camp;
    return !!c && c.regionId === this.scene.region.id;
  }

  toolAction(use: string): string | null {
    if (use !== 'camp') return null;
    if (this.here) return 'Go back to our camp';
    if ((session.state.inventory.campKit ?? 0) > 0 && this.scene.region.outdoor !== false) return 'Set up our little camp';
    return null;
  }

  useTool(use: string) {
    if (use !== 'camp') return;
    if (this.here) void this.enter();
    else void this.setup();
  }

  /** The one-click camp. */
  async setup() {
    const sc = this.scene;
    if (this.busy || !sc.canControl()) return;
    if (sc.region.outdoor === false) {
      ui.toast('Not indoors. Somewhere under the sky.');
      return;
    }
    const spot = findRestSpot(sc.region, sc.pair.x + 60, sc.pair.y + 40, 'camp', 700);
    if (!spot) {
      ui.toast('There\'s no good flat spot close by. Let\'s walk a little further.');
      return;
    }
    this.busy = true;
    await new Promise<void>((res) => sc.controller.walkTo(spot.x - 40, spot.y + 30, res));
    sc.cutscene = true;
    const st = session.state;
    st.camp = { regionId: sc.region.id, x: Math.round(spot.x), y: Math.round(spot.y) };
    st.inventory.campKit = 0;
    sc.pair.neilu.setExpression('happy');
    sc.pair.neilu.setPose('crouch');
    this.build(spot.x, spot.y, true);
    if (sc.companion) {
      sc.companion.scripted = true;
      const r = sc.companion.rig;
      r.setPose('walk');
      void sc.director.tween({ targets: r, x: spot.x + 70, y: spot.y + 34, duration: 700 }).then(() => r.setPose('sit'));
    }
    await sc.director.wait(1300);
    sc.pair.neilu.setPose('stand');
    await sc.director.say(conv('camp_setup', [
      { speaker: 'neilu', text: 'Tent: up. Blanket: down. Lantern: lit. I am an outdoorsman.', expr: 'happy' },
      { speaker: 'cosmica', text: 'You put the tent up backwards the first time.', expr: 'smug' },
      { speaker: 'neilu', text: 'That was a test. To see if you were watching.', expr: 'pout' },
    ]));
    st.story.flags.campsMade = ((st.story.flags.campsMade as number) || 0) + 1;
    session.saveNow();
    this.busy = false;
    await this.menu();
  }

  private build(x: number, y: number, animate: boolean) {
    const sc = this.scene;
    const rm = session.state.settings.reducedMotion;
    const tent = sc.add.image(x + 30, y - 26, 'tent').setOrigin(0.5, 1).setScale(INV).setDepth(y - 26);
    const blanket = sc.add.image(x - 20, y + 18, 'blanket').setScale(INV).setDepth(-940 + y / 100);
    const lantern = sc.add.image(x + 92, y + 22, 'lantern').setOrigin(0.5, 1).setScale(INV).setDepth(y + 22);
    const tea = sc.add.image(x + 56, y + 30, 'teaTin').setScale(INV).setDepth(y + 30);
    this.parts = [tent, blanket, lantern, tea];
    this.tucked = sc.clearScatter(x + 10, y, 120, 70);
    this.glow = sc.add.image(x + 92, y + 8, 'lightPool').setBlendMode(Phaser.BlendModes.ADD).setDepth(9004).setScale(2.4).setAlpha(0);
    if (animate) {
      tent.setScale(0);
      blanket.setScale(0, INV);
      lantern.setAlpha(0);
      tea.setAlpha(0);
      const d = rm ? 1 : 1;
      sc.tweens.add({ targets: tent, scale: INV, duration: 600 * d, ease: 'Back.easeOut' });
      sc.tweens.add({ targets: blanket, scaleX: INV, duration: 500, delay: 400, ease: 'Sine.easeOut' });
      sc.tweens.add({ targets: [lantern, tea], alpha: 1, duration: 400, delay: 800 });
      audio.chime();
    }
    sc.interactions.add({ id: 'our_camp', x: x - 10, y: y + 30, label: 'Our little camp', radius: 110 });
  }

  /** each frame: lantern glow brightens as night falls */
  update(time: number) {
    if (!this.glow) return;
    const night = this.scene.lighting.current.stars;
    const flicker = session.state.settings.reducedMotion ? 0 : Math.sin(time / 180) * 0.04 + Math.sin(time / 67) * 0.03;
    this.glow.setAlpha(Math.max(0, night * 0.55 + flicker * night + (this.scene.lighting.current.warmth > 0.8 ? 0.1 : 0)));
  }

  /** Walk back to camp and open the menu. */
  async enter() {
    const sc = this.scene;
    const c = session.state.camp;
    if (!c || this.busy || !sc.canControl()) return;
    this.busy = true;
    await new Promise<void>((res) => sc.controller.walkTo(c.x - 40, c.y + 30, res));
    sc.cutscene = true;
    if (sc.companion) sc.companion.scripted = true;
    this.busy = false;
    await this.menu();
  }

  private async menu() {
    const comp = getAnimal(session.state.companion.id);
    for (;;) {
      const ph = phaseOf(session.state.world.hour);
      const dark = ph === 'evening' || ph === 'night';
      const choice = await ui.menu.ask('Our little camp', [
        { id: 'sit', label: 'Sit on the blanket and talk' },
        { id: 'stars', label: dark ? 'Lie back and look at the stars' : 'Wait for the stars to come out' },
        { id: 'sleep', label: 'Sleep until morning' },
        ...(comp ? [{ id: 'play', label: `Play with ${comp.name}` }] : []),
        { id: 'leave', label: 'Leave camp up and wander' },
        { id: 'pack', label: 'Pack up camp' },
      ]);
      if (choice === 'leave' || choice === 'pack') {
        this.release();
        if (choice === 'pack') await this.pack();
        return;
      }
      if (choice === 'sit') await this.sitAndTalk();
      if (choice === 'stars') await this.stargaze(dark);
      if (choice === 'sleep') await this.sleep();
      if (choice === 'play') await this.play();
      session.markDirty();
    }
  }

  private release() {
    const sc = this.scene;
    sc.pair.setPose('stand');
    sc.pair.holdingHands = true;
    if (sc.companion) sc.companion.scripted = false;
    sc.cutscene = false;
  }

  private async sitAndTalk() {
    const sc = this.scene;
    const c = session.state.camp!;
    sc.pair.setPosition(c.x - 20, c.y + 26);
    sc.pair.setPose('sitGround');
    sc.pair.holdingHands = true;
    const t = pickTalk();
    session.state.story.flags[`talk:${t.id}`] = true;
    await sc.director.say(conv(`camp_${t.id}`, t.lines));
  }

  private async play() {
    const sc = this.scene;
    const comp = sc.companion;
    const def = getAnimal(session.state.companion.id);
    if (!comp || !def) return;
    comp.rig.setPose('stand');
    await comp.rig.play('hop');
    await comp.rig.play('spin');
    await sc.director.say(conv('camp_play', [
      { speaker: 'companion', text: `${def.name} zooms in a circle around the camp, knocks over the tea tin, and looks extremely proud.` },
      { speaker: 'neilu', text: 'Chaos. Beautiful chaos.', expr: 'happy' },
      { speaker: 'cosmica', text: `${def.name}! Come here, you menace.`, expr: 'happy' },
    ]));
    comp.rig.setPose('sit');
    session.state.companion.bond += 1;
  }

  /** Daylight: let time run to dusk first; then open the night sky. */
  private async stargaze(dark: boolean) {
    const sc = this.scene;
    if (!dark) await this.timeLapse(21, 5000);
    const c = session.state.camp!;
    sc.pair.setPosition(c.x - 20, c.y + 26);
    sc.pair.setPose('sitGround');
    await new Promise<void>((resolve) => {
      sc.scene.launch('stars', { onDone: resolve, companion: session.state.companion.id });
      sc.scene.pause();
    });
    sc.scene.resume();
    session.state.story.flags.stargazed = ((session.state.story.flags.stargazed as number) || 0) + 1;
  }

  /** Smoothly run the clock forward to an hour. */
  timeLapse(toHour: number, ms: number): Promise<void> {
    const st = session.state;
    const from = st.world.hour;
    let span = normaliseHour(toHour - from);
    if (span === 0) span = 24;
    const dur = st.settings.reducedMotion ? Math.min(ms, 1200) : ms;
    const obj = { t: 0 };
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: obj, t: 1, duration: dur, ease: 'Sine.easeInOut',
        onUpdate: () => {
          const h = from + span * obj.t;
          if (normaliseHour(h) < st.world.hour - 12) st.world.day += 1;
          st.world.hour = normaliseHour(h);
        },
        onComplete: () => resolve(),
      });
    });
  }

  private async sleep() {
    const sc = this.scene;
    const st = session.state;
    const c = st.camp!;
    const { cosmica, neilu } = sc.pair;
    const plan = sleepPlan(st.world.hour);
    // lie down side by side on the blanket, heads towards the tent
    sc.pair.setPosition(c.x + 14, c.y + 22);
    sc.pair.holdingHands = false;
    cosmica.setPose('stand').setFacing('down');
    neilu.setPose('stand').setFacing('down');
    cosmica.setPosition(0, -8).setRotation(-Math.PI / 2 + 0.04);
    neilu.setPosition(6, 10).setRotation(-Math.PI / 2 - 0.04);
    cosmica.setExpression('sleepy');
    neilu.setExpression('sleepy');
    this.blanketTop = sc.add.image(c.x - 12, c.y + 22, 'blanketTop').setScale(INV).setDepth(c.y + 60);
    if (sc.companion) {
      const r = sc.companion.rig;
      r.setPosition(c.x + 46, c.y + 40).setPose('sleep').setFacingRight(false);
    }
    await sc.director.say(conv('sleep_start', [
      { speaker: 'neilu', text: 'Goodnight, Cosmo.', expr: 'sleepy' },
      { speaker: 'cosmica', text: 'Goodnight, Golden Retriever.', expr: 'sleepy' },
    ]));
    ui.setCinematic(true);
    const total = Math.max(5000, plan.hoursAsleep * 650);
    // the day counter advances inside the time lapse when the clock passes midnight
    await this.timeLapse(plan.wakeHour, total);
    ui.setCinematic(false);
    // wake up
    cosmica.setRotation(0).setPosition(-sc.pair.spacing, 0);
    neilu.setRotation(0).setPosition(sc.pair.spacing, 0);
    this.blanketTop?.destroy();
    this.blanketTop = undefined;
    sc.pair.setPosition(c.x - 30, c.y + 34);
    sc.pair.setPose('stand');
    sc.pair.holdingHands = true;
    if (sc.companion) sc.companion.rig.setPose('sit');
    const n = ((st.story.flags.nightsCamped as number) || 0);
    st.story.flags.nightsCamped = n + 1;
    await sc.director.say(conv('wake', WAKE_LINES[n % WAKE_LINES.length]));
    cosmica.setExpression('smile');
    neilu.setExpression('smile');
    session.saveNow();
  }

  async pack() {
    const sc = this.scene;
    sc.interactions.remove('our_camp');
    await sc.director.tween({ targets: this.parts, alpha: 0, duration: 450 });
    this.parts.forEach((p) => p.destroy());
    this.tucked.forEach((t) => t.setVisible(true));
    this.tucked = [];
    this.glow?.destroy();
    this.parts = [];
    this.glow = undefined;
    const st = session.state;
    st.camp = null;
    st.inventory.campKit = 1;
    ui.toast('Camp packed. Neilu carries the tent; Cosmica carries the lantern.', 2800);
    session.saveNow();
  }

  /** Leaving the region packs everything up. */
  autoPack() {
    const st = session.state;
    if (st.camp) {
      st.camp = null;
      st.inventory.campKit = 1;
    }
  }
}
