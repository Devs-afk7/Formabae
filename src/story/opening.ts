import type { WorldScene } from '../scenes/WorldScene';
import { Director } from './Director';
import { openingMeeting, openingNarration } from '../data/dialogue/opening';
import { ui } from '../ui/Hud';
import { session } from '../core/Session';
import { audio } from '../audio/AudioManager';
import { refreshObjective } from './objectives';


/**
 * THE FIRST LILY FIELD: the opening cinematic.
 * Camera descends from the sky over the lilies to Cosmica, alone.
 * Neilu appears through the flowers; they meet, talk, and take each
 * other's hands. Player choices colour the conversation (recorded as flags).
 */
export async function runOpening(scene: WorldScene) {
  const pair = scene.pair;
  const { cosmica, neilu } = pair;
  const d = new Director(scene, pair);
  const cam = scene.cameras.main;

  scene.cutscene = true;
  ui.setCinematic(true);
  await ui.fadeTo(1, 0);
  pair.holdingHands = false;
  cosmica.setPosition(0, 0).setFacing('down').setExpression('neutral');
  neilu.setPosition(430, -30).setAlpha(0).setFacing('left').setExpression('neutral');

  // start high above the field, looking at the mountains
  cam.stopFollow();
  cam.setZoom(0.95);
  cam.centerOn(pair.x + 120, 420);

  await ui.fadeTo(0, 2600);
  const descent = d.pan(pair.x + 40, pair.y - 50, 1.7, 9000);
  await d.say(openingNarration);
  await descent;

  // she looks around
  cosmica.setFacing('left');
  await d.wait(900);
  cosmica.setFacing('right');
  await d.wait(900);
  cosmica.setFacing('down');
  cosmica.setExpression('thinking');

  // someone in the lilies
  await d.pan(pair.x + 180, pair.y - 50, 1.5, 1800);
  await d.tween({ targets: neilu, alpha: 1, duration: 900 });
  await d.walk(neilu, 70, 0, 62, 'left');
  neilu.setExpression('surprised');
  cosmica.setFacing('right');
  cosmica.setExpression('surprised');
  await d.pan(pair.x + 35, pair.y - 50, 1.9, 1200);

  d.cueHandler = async (cue) => {
    if (cue === 'offerHand') {
      neilu.armOverride.L = 0.95;
      neilu.setExpression('shy');
    }
    if (cue === 'holdHands') {
      neilu.armOverride.L = null;
      await Promise.all([d.walk(cosmica, -pair.spacing, 0, 40, 'down'), d.walk(neilu, pair.spacing, 0, 40, 'down')]);
      pair.holdingHands = true;
      neilu.setExpression('blush');
      audio.chime();
    }
  };
  await d.say(openingMeeting);

  // make sure the formation is exact even if the cue was skipped quickly
  cosmica.setPosition(-pair.spacing, 0).setAlpha(1);
  neilu.setPosition(pair.spacing, 0).setAlpha(1);
  pair.holdingHands = true;
  cosmica.setExpression('smile');
  neilu.setExpression('smile');

  const st = session.state;
  st.story.flags.openingDone = true;
  st.story.stage = 'explore_meadow';
  refreshObjective(st);
  ui.setObjective(st.story.objective);
  cam.startFollow(pair, true, 0.08, 0.08, 0, 40);
  await d.tween({ targets: cam, zoom: scene.baseZoom(), duration: 1500, ease: 'Sine.easeInOut' });
  ui.setCinematic(false);
  ui.toast('The First Lily Field', 3600);
  scene.cutscene = false;
  session.saveNow();
}
