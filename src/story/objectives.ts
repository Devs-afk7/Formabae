import type { GameState } from '../core/GameState';
import { evalCondition } from '../core/Dialogue';
import { OBJECTIVES } from '../data/objectives';

/** Recompute the objective from story flags; returns true if it changed. */
export function refreshObjective(st: GameState): boolean {
  const next = OBJECTIVES.find((o) => evalCondition(o.when, st))?.text ?? null;
  const changed = next !== st.story.objective;
  st.story.objective = next;
  return changed;
}
