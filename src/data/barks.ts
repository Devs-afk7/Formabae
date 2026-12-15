import type { GameState } from '../core/GameState';
import type { DayPhase } from '../core/WorldClock';
import { evalCondition, type Condition } from '../core/Dialogue';

/** Short, non-blocking lines spoken when the light changes. */
export interface Bark {
  id: string;
  phase: DayPhase;
  speaker: 'cosmica' | 'neilu';
  text: string;
  when?: Condition;
}

export const BARKS: Bark[] = [
  { id: 'dawn1', phase: 'dawn', speaker: 'neilu', text: 'Look, the sky\'s going pink. Good morning, Cosmo.' },
  { id: 'dawn2', phase: 'dawn', speaker: 'cosmica', text: 'Morning already? This place doesn\'t let you be sleepy for long.' },
  { id: 'morning1', phase: 'morning', speaker: 'neilu', text: 'Breakfast-light. Everything looks hungry.' },
  { id: 'morning2', phase: 'morning', speaker: 'cosmica', text: 'Morning. Hold my hand properly, it\'s cold.' },
  { id: 'afternoon1', phase: 'afternoon', speaker: 'neilu', text: 'It\'s warm. I could nap in a field. Can we nap in a field?' },
  { id: 'afternoon2', phase: 'afternoon', speaker: 'cosmica', text: 'Stop squinting, Neilu. You look like a confused potato.' },
  { id: 'golden1', phase: 'golden', speaker: 'neilu', text: 'Golden hour. Your favourite.' },
  { id: 'golden2', phase: 'golden', speaker: 'cosmica', text: 'Everything\'s gold. Even your stupid curls.', },
  { id: 'goldenFalls', phase: 'golden', speaker: 'neilu', text: 'The waterfall\'s gone gold. Like it\'s made of honey.', when: { region: 'mistfalls' } },
  { id: 'goldenField', phase: 'golden', speaker: 'cosmica', text: 'The lilies are glowing.', when: { region: 'firstMeadow' } },
  { id: 'sunset1', phase: 'sunset', speaker: 'neilu', text: 'The sun is setting. Should we find somewhere to rest?' },
  { id: 'sunset2', phase: 'sunset', speaker: 'cosmica', text: 'Look at the sky. Don\'t say anything. Just look.' },
  { id: 'evening1', phase: 'evening', speaker: 'neilu', text: 'It\'s getting dark. We could set up camp if you like.' },
  { id: 'eveningWood', phase: 'evening', speaker: 'neilu', text: 'The wood is getting very dark. Very, very dark. Not that I\'m worried.', when: { region: 'wildwood' } },
  { id: 'night1', phase: 'night', speaker: 'cosmica', text: 'So many stars.' },
  { id: 'night2', phase: 'night', speaker: 'neilu', text: 'Fireflies! Cosmilu, fireflies!' },
  { id: 'nightRing', phase: 'night', speaker: 'cosmica', text: 'I wonder if those mushrooms in the clearing glow now.', when: { all: [{ region: 'wildwood' }, { flag: 'sawRingByDay' }, { not: { flag: 'sawRingAtNight' } }] } },
];

/** Most specific unheard bark for this phase, falling back to repeats. */
export function pickBark(phase: DayPhase, st: GameState): Bark | null {
  const pool = BARKS.filter((b) => b.phase === phase && evalCondition(b.when, st));
  if (!pool.length) return null;
  const specific = pool.filter((b) => b.when);
  const fresh = (list: Bark[]) => list.filter((b) => !st.story.flags[`bark:${b.id}`]);
  return fresh(specific)[0] ?? fresh(pool)[0] ?? pool.find((b) => b.id !== st.story.flags.lastBark) ?? pool[0];
}
