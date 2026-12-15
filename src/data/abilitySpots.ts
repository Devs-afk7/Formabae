import type { FlagValue } from '../core/GameState';
import type { Speaker } from '../core/Dialogue';

type Line = { speaker: Speaker; text: string; expr?: string };

export interface AbilitySpot {
  id: string;
  region: string;
  x: number;
  y: number;
  /** how close the companion must be (px) */
  radius: number;
  /** inventory item granted */
  reward: string;
  /** per-ability outcome: different animation cue, lines and flags */
  outcomes: Record<string, { anim: string; lines: Line[]; set?: Record<string, FlagValue> }>;
}

/** Display names for spot rewards (map fragments of the vanished cartographer, and keepsakes). */
export const REWARD_NAMES: Record<string, string> = {
  mapFragmentStation: 'Map fragment: a railway line',
  mapFragmentLibrary: 'Map fragment: a building with many windows',
  lilyLocket: 'A brass locket with a pressed lily',
  inkPot: 'A pot of lavender ink',
  brassKey: 'A very small brass key',
  letterFragment: 'A folded letter fragment',
  surveyFeather: 'A feather with numbers inked on it',
  surveyPin: 'A cartographer\'s survey pin',
};

/**
 * Optional discoveries reachable only with the right companion.
 * Each accepts 2–4 abilities; every ability solves 2–4 spots.
 * These feed optional evidence into the detective case later.
 */
export const ABILITY_SPOTS: AbilitySpot[] = [
  {
    id: 'hut_floor',
    region: 'sanctuary',
    x: 2560, y: 880, radius: 120,
    reward: 'mapFragmentStation',
    outcomes: {
      resonance: { anim: 'stomp', lines: [
        { speaker: 'companion', text: 'Dudh stamps one small hoof on the hut floor. Thoonk. Then again, somewhere else. Thunk. Hollow.' },
        { speaker: 'cosmica', text: 'There\'s space under this board. Help me lift it, Neilu.', expr: 'surprised' },
        { speaker: 'narration', text: 'Beneath it: a torn piece of map, showing a railway line ending in a circle.' },
      ] },
      burrow: { anim: 'dig', lines: [
        { speaker: 'companion', text: 'Mochi digs furiously by the hut wall and vanishes underneath, then reappears, dusty and proud, with a paper in her teeth.' },
        { speaker: 'neilu', text: 'She robbed the floor.', expr: 'surprised' },
        { speaker: 'narration', text: 'A torn piece of map: a railway line ending in a circle.' },
      ] },
      strength: { anim: 'push', lines: [
        { speaker: 'companion', text: 'Bhalu leans his whole fuzzy weight against the old trunk in the corner until it scrapes aside.' },
        { speaker: 'neilu', text: 'For my calculations, I could have done that.', expr: 'pout' },
        { speaker: 'cosmica', text: 'You couldn\'t open the jam jar this morning. Look, there\'s a paper under where it was.', expr: 'smug' },
      ] },
    },
  },
  {
    id: 'tall_oak',
    region: 'sanctuary',
    x: 900, y: 1500, radius: 130,
    reward: 'mapFragmentLibrary',
    outcomes: {
      branch: { anim: 'climbTree', lines: [
        { speaker: 'companion', text: 'Ember is up the oak in three bounces, tail curling around a branch, and drops something folded into Cosmica\'s hands.' },
        { speaker: 'narration', text: 'A map fragment: a tall building drawn with many tiny windows.' },
      ] },
      climb: { anim: 'climb', lines: [
        { speaker: 'companion', text: 'Pebble hops from root to rock to the low fork of the oak, then onto a knot nobody could reach, and bleats very loudly about it.' },
        { speaker: 'cosmica', text: 'Good girl! Is that a bird\'s nest? Or…paper woven into one.', expr: 'happy' },
        { speaker: 'narration', text: 'A map fragment: a tall building with many tiny windows.' },
      ] },
      scout: { anim: 'run', lines: [
        { speaker: 'companion', text: 'Comet gallops a wide circle and stops, ears forward, by a long shape in the grass: an old ladder, half-buried.' },
        { speaker: 'neilu', text: 'A ladder! I will climb it heroically.', expr: 'happy' },
        { speaker: 'narration', text: 'He climbs it carefully. In the fork of the oak: a map fragment with a many-windowed building.' },
      ] },
    },
  },
  {
    id: 'pond_bottom',
    region: 'sanctuary',
    x: 1780, y: 1720, radius: 170,
    reward: 'lilyLocket',
    outcomes: {
      swim: { anim: 'dive', lines: [
        { speaker: 'companion', text: 'Pani slips out of her bubble into the pond and drifts down, gills fluttering, to something glinting in the weeds.' },
        { speaker: 'narration', text: 'She nudges it up: a brass locket. Inside, a single pressed lily.' },
      ] },
      retrieve: { anim: 'dive', lines: [
        { speaker: 'companion', text: 'Ripple dives, rolls twice for no reason, and surfaces holding a brass locket on her tummy like a tiny treasure chest.' },
        { speaker: 'cosmica', text: 'Show-off. Thank you, baby.', expr: 'happy' },
        { speaker: 'narration', text: 'Inside the locket: a single pressed lily.' },
      ] },
      gentle: { anim: 'approach', lines: [
        { speaker: 'companion', text: 'Fern steps softly to the water\'s edge. A grey heron who had been ignoring everyone walks over, dips its beak, and sets a brass locket at her hooves.' },
        { speaker: 'neilu', text: 'The bird just… gave it to her. Nobody gives me anything.', expr: 'teary' },
        { speaker: 'cosmica', text: 'I gave you my hand this morning, Stewpid.', expr: 'blush' },
      ] },
    },
  },
  {
    id: 'under_bridge',
    region: 'willowbrook',
    x: 1500, y: 1240, radius: 150,
    reward: 'inkPot',
    outcomes: {
      retrieve: { anim: 'dive', lines: [
        { speaker: 'companion', text: 'Ripple wriggles under the bridge, where the water runs narrow and dark, and comes back with a small stoppered pot.' },
        { speaker: 'narration', text: 'Lavender ink. The same colour as the lines on the blank signpost.' },
      ] },
      swim: { anim: 'dive', lines: [
        { speaker: 'companion', text: 'Pani drifts into the shadow of the bridge and pushes a stoppered pot out from between two stones.' },
        { speaker: 'narration', text: 'Lavender ink. The same colour as the lines on the blank signpost.' },
        { speaker: 'neilu', text: 'She\'s so small and she\'s doing detective work. I\'m so proud.', expr: 'teary' },
      ] },
      scent: { anim: 'sniff', lines: [
        { speaker: 'companion', text: 'Sunny\'s nose goes down. Sniff, sniff, sniff along the bank, then a happy bark at a crack in the bridge post.' },
        { speaker: 'cosmica', text: 'Lavender… and ink. Someone hid this here and didn\'t come back for it.', expr: 'thinking' },
      ] },
    },
  },
  {
    id: 'stone_latch',
    region: 'firstMeadow',
    x: 1700, y: 1680, radius: 110,
    reward: 'brassKey',
    outcomes: {
      whiskers: { anim: 'paw', lines: [
        { speaker: 'companion', text: 'Meownie sniffs the standing stone, then pats one golden star with a careful paw. Click.' },
        { speaker: 'narration', text: 'A sliver of stone swings open. Inside: a very small brass key.' },
        { speaker: 'cosmica', text: 'My clever Meownie Coonie.', expr: 'happy' },
      ] },
      listen: { anim: 'ears', lines: [
        { speaker: 'companion', text: 'Momo presses her ear to the stone and her tail goes wild. Tick… tick… something inside is ticking.' },
        { speaker: 'cosmica', text: 'There\'s a mechanism. If I press the stars in order…', expr: 'thinking' },
        { speaker: 'narration', text: 'Click. A tiny compartment, and a very small brass key.' },
      ] },
      tiny: { anim: 'squeeze', lines: [
        { speaker: 'companion', text: 'Thimble trundles into a crack at the base of the stone, sneezes, and backs out dragging a key on a string.' },
        { speaker: 'neilu', text: 'He\'s like a tiny spiky burglar.', expr: 'happy' },
      ] },
      hearing: { anim: 'ears', lines: [
        { speaker: 'companion', text: 'Saffron\'s enormous ears swivel to the stone. She paws at the lowest carving, where the ticking is loudest.' },
        { speaker: 'narration', text: 'A sliver of stone gives way. A very small brass key.' },
      ] },
    },
  },
  {
    id: 'hollow_log',
    region: 'willowbrook',
    x: 640, y: 1480, radius: 120,
    reward: 'letterFragment',
    outcomes: {
      strength: { anim: 'push', lines: [
        { speaker: 'companion', text: 'Bhalu rolls the fallen log over with a grunt, very pleased with himself.' },
        { speaker: 'narration', text: 'Pressed into the soil underneath: a folded scrap of a letter. "…if the map forgets us, I will draw us again…"' },
      ] },
      tiny: { anim: 'squeeze', lines: [
        { speaker: 'companion', text: 'Thimble disappears into the hollow log and emerges at the other end with a paper scrap stuck to his spines.' },
        { speaker: 'cosmica', text: '"…if the map forgets us, I will draw us again…"', expr: 'thinking' },
      ] },
      burrow: { anim: 'dig', lines: [
        { speaker: 'companion', text: 'Mochi digs a neat tunnel under the log and pops up on the far side with a folded paper.' },
        { speaker: 'narration', text: 'Part of a letter: "…if the map forgets us, I will draw us again…"' },
      ] },
      resonance: { anim: 'stomp', lines: [
        { speaker: 'companion', text: 'Dudh stamps beside the log. The ground answers with a soft, hollow note: there\'s a little cavity under it.' },
        { speaker: 'neilu', text: 'I\'ll lift. You grab. Teamwork.', expr: 'happy' },
        { speaker: 'narration', text: 'A letter scrap: "…if the map forgets us, I will draw us again…"' },
      ] },
    },
  },
  {
    id: 'shy_glade',
    region: 'sanctuary',
    x: 400, y: 760, radius: 150,
    reward: 'surveyFeather',
    outcomes: {
      gentle: { anim: 'approach', lines: [
        { speaker: 'companion', text: 'Fern walks into the ferns, slow and quiet. A family of wild deer lifts their heads and doesn\'t run. The smallest one drops a long feather at her feet.' },
        { speaker: 'narration', text: 'Tiny numbers are inked along the feather\'s spine, like map coordinates.' },
      ] },
      listen: { anim: 'ears', lines: [
        { speaker: 'companion', text: 'Momo freezes, one paw up. Rustling. She leads them, slowly, to a ring of flattened ferns where something feathery lies.' },
        { speaker: 'narration', text: 'A long feather with coordinates inked on it.' },
      ] },
      scent: { anim: 'sniff', lines: [
        { speaker: 'companion', text: 'Sunny follows a trail of something sweet into the ferns and lies down beside a feather, tail thumping.' },
        { speaker: 'neilu', text: 'Good boy! Best boy! Second-best boy, after me!', expr: 'happy' },
        { speaker: 'cosmica', text: 'Chup. He\'s the best boy.', expr: 'smug' },
      ] },
      branch: { anim: 'climbTree', lines: [
        { speaker: 'companion', text: 'Ember climbs the birch above the glade and watches. Down below, unbothered, a wild deer is guarding a feather. Ember drops a leaf on its nose; it wanders off.' },
        { speaker: 'narration', text: 'A long feather, coordinates inked along it.' },
      ] },
    },
  },
  {
    id: 'far_ridge',
    region: 'firstMeadow',
    x: 2900, y: 620, radius: 170,
    reward: 'surveyPin',
    outcomes: {
      scout: { anim: 'run', lines: [
        { speaker: 'companion', text: 'Comet takes off towards the ridge, mane flying, and comes back trotting with something shining in her mouth.' },
        { speaker: 'narration', text: 'A cartographer\'s survey pin, its head stamped with two tiny stars.' },
      ] },
      climb: { anim: 'climb', lines: [
        { speaker: 'companion', text: 'Pebble springs up the rocks at the edge of the field and finds a survey pin driven into the highest one.' },
        { speaker: 'cosmica', text: 'Someone measured this field. From up there.', expr: 'thinking' },
      ] },
      hearing: { anim: 'ears', lines: [
        { speaker: 'companion', text: 'Saffron hears a thin metallic ping from the ridge whenever the wind gusts, and walks straight to it.' },
        { speaker: 'narration', text: 'A survey pin, humming in the wind, stamped with two tiny stars.' },
      ] },
      whiskers: { anim: 'paw', lines: [
        { speaker: 'companion', text: 'Meownie stalks a glint in the grass at the foot of the ridge for a full minute, then pounces on it.' },
        { speaker: 'neilu', text: 'She has caught… a pin. A very dangerous pin.', expr: 'thinking' },
        { speaker: 'narration', text: 'A survey pin stamped with two tiny stars.' },
      ] },
    },
  },
];
