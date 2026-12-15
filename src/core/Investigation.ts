import type { FlagValue, GameState } from './GameState';
import { evalCondition, type Condition, type Speaker } from './Dialogue';

/**
 * The detective engine's pure core: inspecting objects (actions with
 * requirements, once-only results, hidden options), evidence, and the
 * evidence board's combinations. Decisions and deductions are branching
 * conversations (core/Dialogue) whose choices require evidence.
 */

export type CaseLine = { speaker: Speaker; text: string; expr?: string };

export interface ActionResult {
  lines?: CaseLine[];
  /** play a named conversation instead of / after lines */
  conv?: string;
  evidence?: string[];
  set?: Record<string, FlagValue>;
  /** open a puzzle by id */
  puzzle?: string;
  item?: string;
  /** a companion gift animation to play first */
  companionAnim?: string;
}

export interface InspectAction {
  id: string;
  label: string;
  /** shown but locked until this holds */
  requires?: Condition;
  /** not shown at all unless this holds */
  hiddenUnless?: Condition;
  /** disappears after use */
  once?: boolean;
  /** a hint shown when locked */
  lockedHint?: string;
  result: ActionResult;
}

export interface InspectDef {
  id: string;
  title: string;
  text: string;
  variants?: { when: Condition; text: string }[];
  actions: InspectAction[];
}

export interface Combo {
  a: string;
  b: string;
  result: string;
  lines: CaseLine[];
}

export function hasEvidence(st: GameState, id: string) {
  return st.investigation.evidence.includes(id);
}

export function addEvidence(st: GameState, ids: string[]) {
  const fresh: string[] = [];
  for (const id of ids) {
    if (!st.investigation.evidence.includes(id)) {
      st.investigation.evidence.push(id);
      fresh.push(id);
    }
  }
  return fresh;
}

const doneKey = (def: InspectDef, a: InspectAction) => `done:${def.id}:${a.id}`;

export function inspectText(def: InspectDef, st: GameState) {
  for (const v of def.variants ?? []) if (evalCondition(v.when, st)) return v.text;
  return def.text;
}

export function availableActions(def: InspectDef, st: GameState): (InspectAction & { locked: boolean })[] {
  return def.actions
    .filter((a) => evalCondition(a.hiddenUnless, st))
    .filter((a) => !(a.once && st.story.flags[doneKey(def, a)]))
    .map((a) => ({ ...a, locked: !evalCondition(a.requires, st) }));
}

/** Apply an action. Returns null if unavailable or locked. */
export function performAction(def: InspectDef, actionId: string, st: GameState) {
  const a = availableActions(def, st).find((x) => x.id === actionId);
  if (!a || a.locked) return null;
  const r = a.result;
  const newEvidence = addEvidence(st, r.evidence ?? []);
  if (r.set) Object.assign(st.story.flags, r.set);
  if (r.item) st.inventory[r.item] = (st.inventory[r.item] ?? 0) + 1;
  st.story.flags[doneKey(def, a)] = true;
  st.investigation.choices[def.id] = a.id;
  return { action: a, newEvidence };
}

/** Try linking two pieces of evidence on the board. */
export function tryCombine(combos: Combo[], a: string, b: string, st: GameState) {
  if (!hasEvidence(st, a) || !hasEvidence(st, b)) return null;
  const c = combos.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
  if (!c || hasEvidence(st, c.result)) return null;
  addEvidence(st, [c.result]);
  st.investigation.boardLinks.push([c.a, c.b]);
  return c;
}
