import type { GameState } from '../core/GameState';
import { evalCondition } from '../core/Dialogue';
import { OBJECTIVES } from '../data/objectives';
import { getAnimal } from '../data/animals';
import { ABILITY_INFO } from '../core/Abilities';

/** Recompute the objective from story flags; returns true if it changed. */
export function refreshObjective(st: GameState): boolean {
  let next = OBJECTIVES.find((o) => evalCondition(o.when, st))?.text ?? null;
  if (next) {
    const a = getAnimal(st.companion.id);
    next = next.replace('{companion}', a?.name ?? 'Your friend').replace('{gift}', a ? ABILITY_INFO[a.ability].name : 'their gift');
  }
  const changed = next !== st.story.objective;
  st.story.objective = next;
  return changed;
}
