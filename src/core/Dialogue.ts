import type { FlagValue, GameState } from './GameState';
import { phaseOf, type DayPhase } from './WorldClock';

/**
 * Data-driven branching dialogue. Conversations are plain data
 * (src/data/dialogue/*); the runner walks them against GameState,
 * applies flags, and records every choice so later scenes can react.
 */

export type Speaker = 'cosmica' | 'neilu' | 'narration' | 'companion';

export type Condition =
  | { flag: string; equals?: FlagValue }
  | { not: Condition }
  | { all: Condition[] }
  | { any: Condition[] }
  | { companion: string }
  | { discovered: string }
  | { evidence: string }
  | { hasItem: string }
  | { region: string }
  | { phase: DayPhase[] };

export interface Choice {
  text: string;
  next?: string;
  set?: Record<string, FlagValue>;
  requires?: Condition;
}

export interface DialogueNode {
  speaker: Speaker;
  text: string;
  /** expression for the speaker (and optionally the listener) */
  expr?: string;
  listenerExpr?: string;
  /** alternate texts; the first whose condition holds wins */
  variants?: { when: Condition; text: string; expr?: string }[];
  next?: string;
  choices?: Choice[];
  set?: Record<string, FlagValue>;
  /** cinematic hooks the scene may react to, e.g. 'blush', 'holdHands' */
  cue?: string;
  /** skip this node entirely unless the condition holds */
  if?: Condition;
  /** where to go when `if` fails (default: `next`) */
  else?: string;
}

export interface Conversation {
  id: string;
  start: string;
  nodes: Record<string, DialogueNode>;
}

export function evalCondition(c: Condition | undefined, st: GameState): boolean {
  if (!c) return true;
  if ('not' in c) return !evalCondition(c.not, st);
  if ('all' in c) return c.all.every((x) => evalCondition(x, st));
  if ('any' in c) return c.any.some((x) => evalCondition(x, st));
  if ('companion' in c) return st.companion.id === c.companion;
  if ('discovered' in c) return st.discoveries.includes(c.discovered);
  if ('evidence' in c) return st.investigation.evidence.includes(c.evidence);
  if ('hasItem' in c) return (st.inventory[c.hasItem] ?? 0) > 0;
  if ('region' in c) return st.world.regionId === c.region;
  if ('phase' in c) return c.phase.includes(phaseOf(st.world.hour));
  const v = st.story.flags[c.flag];
  if (c.equals !== undefined) return v === c.equals;
  return v !== undefined && v !== false && v !== 0 && v !== '';
}

export class DialogueRunner {
  currentId: string | null;
  done = false;

  constructor(readonly conv: Conversation, private st: GameState) {
    this.currentId = null;
    this.enter(conv.start);
  }

  get current(): DialogueNode | null {
    return this.currentId ? this.conv.nodes[this.currentId] ?? null : null;
  }

  private enter(id: string | undefined) {
    let guard = 0;
    while (id && guard++ < 100) {
      const node = this.conv.nodes[id];
      if (!node) break;
      if (!evalCondition(node.if, this.st)) {
        id = node.else ?? node.next;
        continue;
      }
      this.currentId = id;
      if (node.set) Object.assign(this.st.story.flags, node.set);
      return;
    }
    this.currentId = null;
    this.done = true;
  }

  resolvedText(): string {
    const n = this.current;
    if (!n) return '';
    for (const v of n.variants ?? []) if (evalCondition(v.when, this.st)) return v.text;
    return n.text;
  }

  resolvedExpr(): string | undefined {
    const n = this.current;
    if (!n) return undefined;
    for (const v of n.variants ?? []) if (evalCondition(v.when, this.st)) return v.expr ?? n.expr;
    return n.expr;
  }

  availableChoices(): Choice[] {
    return (this.current?.choices ?? []).filter((c) => evalCondition(c.requires, this.st));
  }

  get awaitingChoice(): boolean {
    return this.availableChoices().length > 0;
  }

  advance() {
    const n = this.current;
    if (!n || this.awaitingChoice) return;
    this.enter(n.next);
  }

  choose(index: number) {
    const n = this.current;
    const choice = this.availableChoices()[index];
    if (!n || !choice) return;
    this.st.story.flags[`choice:${this.conv.id}:${this.currentId}`] = choice.text;
    if (choice.set) Object.assign(this.st.story.flags, choice.set);
    this.enter(choice.next);
  }
}
