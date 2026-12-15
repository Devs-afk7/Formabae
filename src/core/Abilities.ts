import type { GameState } from './GameState';
import { ABILITY_SPOTS, type AbilitySpot } from '../data/abilitySpots';

/**
 * Companion abilities. Each of the 14 animals owns exactly one.
 * Ability spots in the world list which abilities can solve them,
 * each with its own outcome, so every companion has a different
 * route to discoveries and none is strictly better.
 */
export const ABILITY_IDS = [
  'whiskers', // Maine Coon: Hidden Whiskers
  'strength', // Bear cub: Gentle Strength
  'scent', // Golden retriever: Scent Tracker
  'listen', // Puppy: Sound Listener
  'swim', // Axolotl: Aquatic Explorer
  'climb', // Baby goat: Little Climber
  'resonance', // Calf: Earth Resonance
  'scout', // Baby horse: Swift Scout
  'branch', // Red panda: Branch Explorer
  'retrieve', // Otter: Water Retriever
  'hearing', // Fennec: Desert Hearing
  'tiny', // Hedgehog: Tiny Passage
  'gentle', // Fawn: Gentle Presence
  'burrow', // Bunny: Burrow Discoverer
] as const;

export type AbilityId = (typeof ABILITY_IDS)[number];

export const ABILITY_INFO: Record<AbilityId, { name: string; verb: string; desc: string }> = {
  whiskers: { name: 'Hidden Whiskers', verb: 'Search', desc: 'Notices concealed objects, tiny mechanisms and overlooked details.' },
  strength: { name: 'Gentle Strength', verb: 'Push', desc: 'Moves heavy things, opens blocked passages, reveals hidden compartments.' },
  scent: { name: 'Scent Tracker', verb: 'Sniff', desc: 'Follows scent trails and knows what was handled recently.' },
  listen: { name: 'Sound Listener', verb: 'Listen', desc: 'Hears faint sounds, distant movement and hidden mechanisms.' },
  swim: { name: 'Aquatic Explorer', verb: 'Dive', desc: 'Explores underwater, retrieves sunken things, works water mechanisms.' },
  climb: { name: 'Little Climber', verb: 'Climb', desc: 'Reaches high ledges and platforms nobody else can.' },
  resonance: { name: 'Earth Resonance', verb: 'Stomp', desc: 'Feels hollow floors, underground spaces and strange vibrations.' },
  scout: { name: 'Swift Scout', verb: 'Scout', desc: 'Runs ahead to distant places and spots other routes.' },
  branch: { name: 'Branch Explorer', verb: 'Climb up', desc: 'Moves through tree branches and finds things in the leaves.' },
  retrieve: { name: 'Water Retriever', verb: 'Fetch', desc: 'Retrieves things from narrow channels and underwater.' },
  hearing: { name: 'Desert Hearing', verb: 'Listen', desc: 'Hears movement through walls and structures.' },
  tiny: { name: 'Tiny Passage', verb: 'Squeeze in', desc: 'Fits into small spaces and narrow openings.' },
  gentle: { name: 'Gentle Presence', verb: 'Approach', desc: 'Calms shy wildlife and notices delicate signs.' },
  burrow: { name: 'Burrow Discoverer', verb: 'Dig', desc: 'Finds little tunnels, burrows and hidden entrances.' },
};

export function spotsFor(ability: string): AbilitySpot[] {
  return ABILITY_SPOTS.filter((s) => ability in s.outcomes);
}

export function getSpot(id: string) {
  return ABILITY_SPOTS.find((s) => s.id === id);
}

export type AbilityResult =
  | { kind: 'solved'; spot: AbilitySpot; ability: string }
  | { kind: 'alreadyDone'; spot: AbilitySpot }
  | { kind: 'cannot'; spot: AbilitySpot }
  | { kind: 'nothing' };

/** Apply an ability at a spot (or nowhere). Mutates state on success. */
export function useAbility(st: GameState, ability: string, spotId: string | null): AbilityResult {
  const spot = spotId ? getSpot(spotId) : undefined;
  if (!spot) return { kind: 'nothing' };
  const key = `spot:${spot.id}`;
  if (st.discoveries.includes(key)) return { kind: 'alreadyDone', spot };
  const outcome = spot.outcomes[ability];
  if (!outcome) return { kind: 'cannot', spot };
  st.discoveries.push(key);
  st.inventory[spot.reward] = (st.inventory[spot.reward] ?? 0) + 1;
  st.story.flags[`spotBy:${spot.id}`] = ability;
  Object.assign(st.story.flags, outcome.set ?? {});
  return { kind: 'solved', spot, ability };
}
