import type { Condition } from '../core/Dialogue';

/**
 * The current objective is the FIRST entry whose condition holds.
 * Later story beats go at the top. Keep wording gentle and short.
 */
export const OBJECTIVES: { when: Condition; text: string | null }[] = [
  { when: { flag: 'sanctuaryOpen' }, text: 'Follow the animal calls through the clearing fog.' },
  { when: { all: [{ flag: 'foundCompass' }, { flag: 'sawBlankSign' }] }, text: 'The fog to the east hides something. Rest, explore, or wait for it to lift.' },
  { when: { flag: 'foundCompass' }, text: 'The glint was a compass. Something else on this trail feels important.' },
  { when: { flag: 'reachedBrook' }, text: 'Find what was glinting near the brook.' },
  { when: { flag: 'openingDone' }, text: 'Follow the path east, towards the glint.' },
];
