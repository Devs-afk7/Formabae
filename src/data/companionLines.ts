import type { AbilityId } from '../core/Abilities';

/** Neilu's reaction when Cosmica chooses each kind of companion. */
export const NEILU_ON_CHOICE: Record<string, string> = {
  maineCoon: 'A Meownie for my Meownie Coonie. She\'s already judging me. I love her.',
  bearCub: 'We have a bear. We have a BEAR. Nobody will ever bully us again.',
  goldenRetriever: 'Two golden retrievers. One of us is better at fetching. It\'s not me.',
  puppy: 'She\'s the size of a bread roll and she has a job. I\'m so proud I could cry. I am crying.',
  axolotl: 'She smiles all the time. Like you when you think I\'m not looking.',
  babyGoat: 'She will climb everything, including me, and I accept this.',
  calf: 'He\'s so calm. He\'s like a cloud that eats grass.',
  babyHorse: 'Comet! Because she\'s fast! Also because she\'s beautiful. Like someone else I know.',
  redPanda: 'He\'s wearing your neck like a scarf. I\'m jealous of a red panda. This is new.',
  otter: 'She holds hands. Cosmilu. She HOLDS HANDS. Like us.',
  fennec: 'Her ears are bigger than her whole personality. Wait, no. Same size.',
  hedgehog: 'He\'s asleep in your hands. I\'ll be quiet forever now.',
  fawn: 'She walks exactly like you. Graceful. I walk like a shopping trolley.',
  bunny: 'She binkied into your arms. I didn\'t know that was a word until today and now it\'s my favourite.',
};

/** Little flavour when the gift is used with nothing nearby. */
export const ABILITY_IDLE: Record<AbilityId, string[]> = {
  whiskers: ['{name} inspects a blade of grass very seriously. Nothing hidden here.', '{name} sits, tail curled, and stares at nothing. Cats.'],
  strength: ['{name} leans on a very small rock. It does not move. He looks offended.', '{name} gives the ground a hug. Nothing to push here.'],
  scent: ['{name} sniffs the air. Grass, flowers, and you. Nothing strange.', '{name} follows a scent in a circle and ends up back at Neilu\'s shoes.'],
  listen: ['{name} tilts her head. Just wind and birds.', '{name} listens hard, then sneezes.'],
  swim: ['{name} looks around for water. None here. She smiles anyway.', '{name} does a slow loop in her bubble. Nothing to dive for.'],
  climb: ['{name} climbs onto Neilu\'s back. Not useful. Very fun.', '{name} looks for something tall. The tallest thing nearby is Neilu.'],
  resonance: ['{name} stamps a hoof. The ground feels solid and ordinary.', '{name} listens to the earth. It says nothing interesting today.'],
  scout: ['{name} runs a quick loop and comes back. Nothing new over there.', '{name} trots to the edge of the path and back, satisfied.'],
  branch: ['{name} looks for a tree to climb. None close enough.', '{name} climbs Neilu instead. Neilu is not a tree, but tries his best.'],
  retrieve: ['{name} checks for water. Bone dry. She lies down in protest.', '{name} retrieves a pebble and presents it proudly. It\'s just a pebble.'],
  hearing: ['{name}\'s ears swivel. Nothing unusual. Just your heartbeat. Hmm.', '{name} listens through the ground. Only worms, minding their business.'],
  tiny: ['{name} looks for a gap to squeeze into. Everything here is wide open.', '{name} curls up in Cosmica\'s shoe instead.'],
  gentle: ['{name} looks around softly. No shy creatures nearby.', '{name} nuzzles Cosmica\'s hand. That\'s all for now.'],
  burrow: ['{name} digs a little test hole. Just soil.', '{name} digs, inspects, and fills it back in. A job well done.'],
};

/** Species-specific "play" animation names. */
export const PLAY_ANIM: Record<string, string> = {
  goldenRetriever: 'spin', puppy: 'spin', otter: 'spin', fennec: 'spin',
  babyGoat: 'hop', bunny: 'hop', fawn: 'hop', babyHorse: 'hop', calf: 'hop',
  maineCoon: 'paw', redPanda: 'paw', bearCub: 'push', hedgehog: 'squeeze', axolotl: 'spin',
};
