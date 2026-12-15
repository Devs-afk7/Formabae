import type { Condition } from '../core/Dialogue';

/**
 * The current objective is the FIRST entry whose condition holds.
 * Later story beats go at the top. Keep wording gentle and short.
 * Placeholders: {companion} = companion's name, {gift} = their ability name.
 */
export const OBJECTIVES: { when: Condition; text: string | null }[] = [
  { when: { flag: 'sawRails' }, text: 'Old rails lead east from Mistfalls to a station. Rest a while if you like; it will wait.' },
  { when: { region: 'mistfalls' }, text: 'Explore the falls. There\'s a viewpoint to the east, and something beyond the trees.' },
  { when: { flag: 'knowsHollowmere' }, text: 'Hollowmere lies somewhere east, past the Wildwood. If it\'s still there.' },
  { when: { flag: 'wildwoodArrived' }, text: 'Follow the path through the Wildwood. (Your folding chairs are in the bag.)' },
  { when: { flag: 'companionLocked' }, text: 'Into the deep green wood, all three of you.' },
  { when: { flag: 'companionChosen' }, text: '{companion} is with you. Try {gift} near curious places, then take the path east.' },
  { when: { flag: 'readLedger' }, text: 'Spend time with the animals. Let one of them choose you.' },
  { when: { flag: 'sanctuaryArrived' }, text: 'Look inside the keeper\'s hut.' },
  { when: { flag: 'sanctuaryOpen' }, text: 'Follow the animal calls through the clearing fog.' },
  { when: { all: [{ flag: 'foundCompass' }, { flag: 'sawBlankSign' }] }, text: 'The compass keeps turning towards the fog in the east.' },
  { when: { flag: 'foundCompass' }, text: 'The glint was a compass. Something else on this trail feels important.' },
  { when: { flag: 'reachedBrook' }, text: 'Find what was glinting near the brook.' },
  { when: { flag: 'openingDone' }, text: 'Follow the path east, towards the glint.' },
];
