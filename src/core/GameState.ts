/**
 * The single, versioned source of truth for a playthrough.
 * Every system reads and writes this object; SaveManager persists it.
 * Bump CURRENT_VERSION whenever the shape changes and extend `migrate`.
 */

export const CURRENT_VERSION = 1;

export type FlagValue = boolean | number | string;

export interface SettingsState {
  reducedMotion: boolean;
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  ambienceOn: boolean;
  musicOn: boolean;
  textScale: number; // 1 = default
  timeFlows: boolean; // whether the world clock advances on its own
}

export interface WorldState {
  regionId: string;
  x: number;
  y: number;
  hour: number; // 0..24
  day: number;
  unlockedRegions: string[];
  visitedRegions: string[];
}

export interface StoryState {
  stage: string; // id of the current main-story beat
  flags: Record<string, FlagValue>;
  seenScenes: string[];
  objective: string | null;
}

export interface CompanionState {
  id: string | null;
  bond: number;
}

export interface InvestigationState {
  chapter: number;
  evidence: string[];
  choices: Record<string, string>; // decisionId -> optionId
  deductions: Record<string, string>;
  boardLinks: [string, string][];
  conclusion: string | null;
}

export interface GardenState {
  plots: Record<string, { variety: string | null; stage: number; watered: boolean; soil: boolean }>;
  collected: Record<string, number>; // variety -> count
  discovered: string[];
  keepsakes: { id: string; kind: string; name: string; data: Record<string, unknown> }[];
}

export interface PlacementState {
  regionId: string;
  x: number;
  y: number;
}

export interface GameState {
  version: number;
  createdAt: number;
  updatedAt: number;
  playSeconds: number;
  world: WorldState;
  story: StoryState;
  companion: CompanionState;
  inventory: Record<string, number>;
  investigation: InvestigationState;
  garden: GardenState;
  incidents: string[];
  chairs: PlacementState | null;
  camp: PlacementState | null;
  lettersRead: string[];
  discoveries: string[];
  settings: SettingsState;
}

function prefersReducedMotion(): boolean {
  try {
    return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function createInitialState(): GameState {
  const now = Date.now();
  return {
    version: CURRENT_VERSION,
    createdAt: now,
    updatedAt: now,
    playSeconds: 0,
    world: {
      regionId: 'firstMeadow',
      x: -1,
      y: -1,
      hour: 16.2,
      day: 1,
      unlockedRegions: ['firstMeadow'],
      visitedRegions: [],
    },
    story: { stage: 'opening', flags: {}, seenScenes: [], objective: null },
    companion: { id: null, bond: 0 },
    inventory: { foldingChairs: 1, campKit: 1 },
    investigation: { chapter: 0, evidence: [], choices: {}, deductions: {}, boardLinks: [], conclusion: null },
    garden: { plots: {}, collected: {}, discovered: [], keepsakes: [] },
    incidents: [],
    chairs: null,
    camp: null,
    lettersRead: [],
    discoveries: [],
    settings: {
      reducedMotion: prefersReducedMotion(),
      musicVolume: 0.5,
      sfxVolume: 0.7,
      ambienceOn: true,
      musicOn: true,
      textScale: 1,
      timeFlows: true,
    },
  };
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Recursively overlay `saved` onto `defaults`, keeping defaults for anything missing or mistyped. */
function deepMerge<T>(defaults: T, saved: unknown): T {
  if (!isPlainObject(defaults) || !isPlainObject(saved)) {
    if (saved === undefined) return defaults;
    if (Array.isArray(defaults)) return (Array.isArray(saved) ? saved : defaults) as T;
    if (defaults === null) return saved as T; // nullable slots accept whatever was saved
    if (typeof saved === typeof defaults) return saved as T;
    return defaults;
  }
  const out: Record<string, unknown> = { ...defaults };
  for (const [k, v] of Object.entries(saved)) {
    const d = (defaults as Record<string, unknown>)[k];
    // Free-form maps (flags, choices...) have empty-object defaults: take saved wholesale.
    if (isPlainObject(d) && Object.keys(d).length === 0 && isPlainObject(v)) out[k] = v;
    else if (k in (defaults as object)) out[k] = deepMerge(d, v);
    else out[k] = v;
  }
  return out as T;
}

/** Bring any saved value up to the current shape. Never throws. */
export function migrate(raw: unknown): GameState {
  const fresh = createInitialState();
  if (!isPlainObject(raw)) return fresh;
  const merged = deepMerge(fresh, raw);
  // Version-specific transforms go here, e.g. if ((raw.version ?? 0) < 2) { ... }
  merged.version = CURRENT_VERSION;
  return merged;
}
