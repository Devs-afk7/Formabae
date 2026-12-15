import type { WorldScene } from '../scenes/WorldScene';
import { session } from '../core/Session';
import { getAnimal, type AnimalDef } from '../data/animals';
import { ui } from '../ui/Hud';
import { audio } from '../audio/AudioManager';
import type { AnimalAction } from '../ui/AnimalCard';
import type { Conversation, Speaker } from '../core/Dialogue';
import { NEILU_ON_CHOICE, ABILITY_IDLE, PLAY_ANIM } from '../data/companionLines';
import { useAbility, ABILITY_INFO } from '../core/Abilities';
import { ABILITY_SPOTS, REWARD_NAMES } from '../data/abilitySpots';
import { Companion } from '../systems/Wildlife';
import { nearestWalkable } from '../world/Region';

const pick = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

function bump(key: string) {
  const f = session.state.story.flags;
  f[key] = ((f[key] as number) || 0) + 1;
  return f[key] as number;
}

/** Open the storybook card for a sanctuary animal. */
export async function openAnimal(scene: WorldScene, id: string) {
  const def = getAnimal(id);
  const wl = scene.wildlife;
  if (!def || !wl) return;
  const roamer = wl.get(id);
  if (!roamer) return;
  const rig = roamer.rig;
  scene.controller.stop();
  scene.focusAnimal = id;
  rig.setFacingRight(scene.pair.x > rig.x);
  rig.setPose('stand');
  rig.setExpression('curious');
  scene.pair.setFacing(rig.x < scene.pair.x ? 'left' : 'right');
  const st = session.state;
  const { cosmica, neilu } = scene.pair;
  // lift the view so the animal sits above the card
  const cam = scene.cameras.main;
  cam.setFollowOffset(0, -cam.height / cam.zoom / 4.2);

  await ui.animalCard.show(
    def,
    { chosenId: st.companion.id, locked: !!st.story.flags.companionLocked, walking: wl.walkingWith === id },
    async (act: AnimalAction) => {
      switch (act) {
        case 'pet': {
          bump(`pet:${id}`);
          cosmica.setExpression('happy');
          void rig.play('pet');
          if (Math.random() < 0.4) neilu.setExpression('blush');
          return pick(def.pet);
        }
        case 'feed': {
          bump(`fed:${id}`);
          void rig.play('feed');
          cosmica.setExpression('smile');
          return `Cosmica offers ${def.food}. ${pick(def.feed)}`;
        }
        case 'play': {
          bump(`played:${id}`);
          neilu.setExpression('happy');
          void rig.play(PLAY_ANIM[def.species] ?? 'play');
          return pick(def.play);
        }
        case 'fact': {
          const n = bump(`fact:${id}`);
          rig.burst('sparkle', 3);
          cosmica.setExpression('thinking');
          return def.facts[(n - 1) % def.facts.length];
        }
        case 'walk':
          wl.walkingWith = id;
          return def.walk;
        case 'endWalk':
          wl.walkingWith = null;
          return null;
        case 'choose':
          scene.pendingChoose = id;
          return null;
      }
      return null;
    },
  ).then(() => undefined);

  scene.focusAnimal = null;
  cam.setFollowOffset(0, 40);
  cosmica.setExpression('neutral');
  neilu.setExpression('neutral');
  session.markDirty();
  // the card resolves on close; a 'choose' closes it too, so check the request flag
  if (scene.pendingChoose === id) {
    scene.pendingChoose = null;
    await chooseCompanion(scene, def);
  }
}

/** The moment a companion joins. Switching is allowed until they leave the sanctuary. */
export async function chooseCompanion(scene: WorldScene, def: AnimalDef) {
  const st = session.state;
  const prev = getAnimal(st.companion.id);
  const conv: Conversation = {
    id: `choose_${def.id}`,
    start: 'c1',
    nodes: {
      c1: {
        speaker: 'cosmica',
        text: prev ? `${prev.name}, you\'re wonderful. But… ${def.name}, would you come with us instead?` : `${def.name}… would you like to come with us?`,
        expr: 'blush',
        next: 'c2',
      },
      c2: { speaker: 'companion', text: def.choose, next: 'c3' },
      c3: { speaker: 'neilu', text: NEILU_ON_CHOICE[def.species] ?? 'Our team just got so much cuter.', expr: 'happy', next: 'c4' },
      c4: { speaker: 'cosmica', text: `Welcome to the team, ${def.name}.`, expr: 'happy', set: { companionChosen: true } },
    },
  };
  scene.cutscene = true;
  const roamer = scene.wildlife?.get(def.id);
  roamer?.rig.play('pet');
  await scene.director.say(conv);
  st.companion.id = def.id;
  st.companion.bond = Math.max(st.companion.bond, 1);
  st.story.flags[`companionWas:${def.id}`] = true;
  // swap rigs: the newly chosen animal leaves the herd, the previous one goes home
  const at = roamer ? { x: roamer.rig.x, y: roamer.rig.y } : { x: scene.pair.x - 60, y: scene.pair.y };
  scene.wildlife?.remove(def.id);
  scene.interactions.remove(`animal:${def.id}`);
  if (prev && scene.companion) {
    scene.companion.rig.destroy();
    scene.companion = undefined;
    scene.returnToHerd(prev);
  }
  scene.companion = new Companion(scene, def, at.x + 60, at.y - 14);
  if (scene.wildlife?.walkingWith === def.id) scene.wildlife.walkingWith = null;
  ui.badge.set(def);
  audio.chime();
  scene.cutscene = false;
  scene.updateObjective();
  session.saveNow();
}

function convFromLines(id: string, lines: { speaker: Speaker; text: string; expr?: string }[]): Conversation {
  const nodes: Conversation['nodes'] = {};
  lines.forEach((l, i) => {
    nodes[`n${i}`] = { speaker: l.speaker, text: l.text, expr: l.expr, next: i < lines.length - 1 ? `n${i + 1}` : undefined };
  });
  return { id, start: 'n0', nodes };
}

/** Nearest unsolved spot in this region within `scale × radius` of a point. */
export function nearestSpot(scene: WorldScene, x: number, y: number, scale = 1) {
  let best: (typeof ABILITY_SPOTS)[number] | null = null;
  let bestD = Infinity;
  for (const s of ABILITY_SPOTS) {
    if (s.region !== scene.region.id) continue;
    if (session.state.discoveries.includes(`spot:${s.id}`)) continue;
    const d = Math.hypot(s.x - x, s.y - y);
    if (d < s.radius * scale && d < bestD) {
      best = s;
      bestD = d;
    }
  }
  return best;
}

/** Use the companion's gift here. */
export async function useCompanionAbility(scene: WorldScene) {
  const st = session.state;
  const def = getAnimal(st.companion.id);
  const comp = scene.companion;
  if (!def || !comp || !scene.canControl()) return;
  comp.wake();
  const spot = nearestSpot(scene, scene.pair.x, scene.pair.y);
  const res = useAbility(st, def.ability, spot?.id ?? null);
  const name = def.name;
  if (res.kind === 'nothing' || res.kind === 'alreadyDone') {
    void comp.rig.play(def.ability === 'scent' ? 'sniff' : def.ability === 'burrow' ? 'dig' : 'ears');
    ui.toast(pick(ABILITY_IDLE[def.ability]).replace('{name}', name), 3200);
    return;
  }
  scene.controller.stop();
  scene.cutscene = true;
  comp.scripted = true;
  const s = res.spot;
  const water = s.outcomes[def.ability]?.anim === 'dive' || def.look.bubble;
  const dest = water ? { x: s.x, y: s.y } : nearestWalkable(scene.region, s.x, s.y + 10);
  comp.rig.setFacingRight(dest.x > comp.rig.x);
  comp.rig.setPose('walk');
  await scene.director.tween({ targets: comp.rig, x: dest.x, y: dest.y, duration: Math.min(1400, Math.hypot(dest.x - comp.rig.x, dest.y - comp.rig.y) * 6), ease: 'Sine.easeInOut' });
  comp.rig.setPose('stand');
  if (res.kind === 'cannot') {
    comp.rig.setExpression('curious');
    await comp.rig.play('ears');
    ui.toast(`${name} studies it, then looks back at you. This needs a different kind of gift.`, 3600);
    st.story.flags[`spotSeen:${s.id}`] = true;
  } else {
    const outcome = s.outcomes[def.ability];
    await comp.rig.play(outcome.anim);
    await scene.director.say(convFromLines(`spot_${s.id}_${def.ability}`, outcome.lines));
    audio.chime();
    ui.toast(`Found: ${REWARD_NAMES[s.reward] ?? s.reward}`, 3400);
    st.companion.bond += 1;
  }
  comp.scripted = false;
  scene.cutscene = false;
  scene.updateObjective();
  session.saveNow();
}

export function abilityLabel(def: AnimalDef) {
  return ABILITY_INFO[def.ability].name;
}
