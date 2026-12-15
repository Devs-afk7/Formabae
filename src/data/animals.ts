import type { AbilityId } from '../core/Abilities';

export type EarType = 'pointy' | 'tufted' | 'round' | 'floppy' | 'long' | 'huge' | 'small' | 'gills' | 'goat' | 'tiny';
export type TailType = 'plume' | 'short' | 'curl' | 'fin' | 'flick' | 'tuft' | 'horse' | 'ringed' | 'flat' | 'bushy' | 'none' | 'pom';
export type Pattern = 'tabby' | 'patches' | 'spots' | 'spines' | 'none' | 'blaze';

export interface AnimalLook {
  body: { w: number; h: number; color: string; belly: string; pattern: Pattern; patternColor?: string };
  head: { r: number; color: string; muzzle?: string; longMuzzle?: boolean; mask?: 'redPanda' | 'otter' | 'none' };
  ears: { type: EarType; color: string; inner: string };
  tail: { type: TailType; color: string; tip?: string };
  legs: { len: number; w: number; color: string; paw: string };
  nose: string;
  eye?: string;
  horns?: boolean;
  mane?: string;
  /** rides in a floating water bubble instead of walking */
  bubble?: boolean;
}

export interface AnimalDef {
  id: string;
  name: string;
  species: string;
  speciesName: string;
  pronoun: 'she' | 'he';
  personality: string;
  ability: AbilityId;
  look: AnimalLook;
  /** sanctuary home position */
  home: { x: number; y: number; roam: number };
  food: string;
  facts: string[];
  pet: string[];
  feed: string[];
  play: string[];
  walk: string;
  choose: string;
}

export const ANIMALS: AnimalDef[] = [
  {
    id: 'meownie', name: 'Meownie', species: 'maineCoon', speciesName: 'Maine Coon kitten', pronoun: 'she',
    personality: 'Dignified, fluffy, secretly a menace. Notices everything and pretends not to care.',
    ability: 'whiskers',
    look: {
      body: { w: 44, h: 25, color: '#8a6a4a', belly: '#efe3c8', pattern: 'tabby', patternColor: '#5b4636' },
      head: { r: 14, color: '#8a6a4a', muzzle: '#f4efe1' },
      ears: { type: 'tufted', color: '#7a5a3e', inner: '#e8b4a6' },
      tail: { type: 'plume', color: '#7a5a3e', tip: '#5b4636' },
      legs: { len: 11, w: 7, color: '#8a6a4a', paw: '#f4efe1' }, nose: '#c9827a', eye: '#6f8f3a',
    },
    home: { x: 2300, y: 980, roam: 140 }, food: 'a saucer of moon-cream',
    facts: [
      'Maine Coons are one of the largest domestic cat breeds. The tufts on their ears and their wide, furry "snowshoe" paws helped their ancestors through snowy New England winters.',
      'Many Maine Coons chirp and trill instead of meowing, a little like a bird.',
      'They take years to finish growing: often three to five.',
    ],
    pet: ['Meownie leans into Cosmica\'s hand and purrs like a tiny engine.', 'Meownie allows exactly four pats, then headbutts Neilu\'s knee instead.', 'Meownie flops onto her back. It is a trap. Cosmica knows it is a trap. She pats the tummy anyway.'],
    feed: ['Meownie laps the moon-cream with great dignity, then sneezes into it.', 'Meownie eats delicately and gives Neilu a look that says "you may watch".'],
    play: ['Neilu dangles a ribbon. Meownie ignores it for ten seconds, then attacks it like it insulted her family.', 'Meownie chases a beam of light off Cosmica\'s locket and trills.'],
    walk: 'Meownie walks a few steps ahead, tail high like a flag, checking they are still following.',
    choose: 'Meownie blinks slowly at Cosmica. In cat, that means: obviously.',
  },
  {
    id: 'bhalu', name: 'Bhalu', species: 'bearCub', speciesName: 'Bear cub', pronoun: 'he',
    personality: 'Sleepy, strong, enormous hugs. Believes every problem can be solved by leaning on it.',
    ability: 'strength',
    look: {
      body: { w: 48, h: 33, color: '#6b4a33', belly: '#8a6a4a', pattern: 'none' },
      head: { r: 16, color: '#6b4a33', muzzle: '#c9a57a' },
      ears: { type: 'round', color: '#5a3d2a', inner: '#8a6a4a' },
      tail: { type: 'short', color: '#5a3d2a' },
      legs: { len: 12, w: 10, color: '#5a3d2a', paw: '#3c2e24' }, nose: '#2a211c',
    },
    home: { x: 1150, y: 1200, roam: 120 }, food: 'a honeycomb that tastes faintly of sunsets',
    facts: [
      'Black bear cubs are born in the winter den weighing well under a kilogram, about as much as a small loaf of bread.',
      'Cubs stay with their mother for over a year, often until their second summer, learning where to find food.',
      'Young bears are excellent climbers and scramble up trees when they feel unsure.',
    ],
    pet: ['Bhalu rolls into Cosmica\'s lap. All of him. Her legs disappear.', 'Bhalu hugs Neilu\'s leg and refuses to let go. Neilu is now a bear accessory.'],
    feed: ['Bhalu holds the honeycomb with both paws and makes small happy grunting noises.', 'Bhalu eats half and offers the other half to Neilu, sticky and sincere.'],
    play: ['Bhalu and Neilu wrestle. Bhalu wins. Bhalu always wins.', 'Bhalu rolls down a small slope on purpose, then runs back up to do it again.'],
    walk: 'Bhalu pads along, occasionally sitting down in the middle of the path to think about things.',
    choose: 'Bhalu flops at Cosmica\'s feet and yawns, which is bear for "yes, and I\'m bringing snacks".',
  },
  {
    id: 'sunny', name: 'Sunny', species: 'goldenRetriever', speciesName: 'Golden retriever', pronoun: 'he',
    personality: 'Pure sunshine. Loves everyone instantly. Has never had a bad day in his life.',
    ability: 'scent',
    look: {
      body: { w: 56, h: 27, color: '#d9a55b', belly: '#e8c08a', pattern: 'none' },
      head: { r: 15, color: '#d9a55b', muzzle: '#e8c08a', longMuzzle: true },
      ears: { type: 'floppy', color: '#c48f45', inner: '#c48f45' },
      tail: { type: 'plume', color: '#d9a55b', tip: '#e8c08a' },
      legs: { len: 18, w: 8, color: '#d9a55b', paw: '#c48f45' }, nose: '#3c2e24',
    },
    home: { x: 1500, y: 1050, roam: 220 }, food: 'a cloud biscuit shaped like a bone',
    facts: [
      'Golden retrievers were bred in the Scottish Highlands in the 1800s to fetch birds from water and rough ground.',
      'They have a "soft mouth": they can carry something as delicate as an egg without breaking it.',
      'Their double coat is water-repellent, which is why they treat every puddle as an invitation.',
    ],
    pet: ['Sunny\'s whole body wags, not just his tail.', 'Sunny rests his chin on Cosmica\'s knee and gazes up like she invented the sun.'],
    feed: ['The cloud biscuit is gone. Sunny looks at the empty hand like it was a magic trick.', 'Sunny takes the biscuit so gently, then does three happy spins.'],
    play: ['Neilu throws a stick. Sunny brings back the stick, a pinecone and a different, larger stick.', 'Sunny and Neilu run in circles. It is unclear who is chasing whom.'],
    walk: 'Sunny trots alongside, tail going like a metronome, checking in with Cosmica every few steps.',
    choose: 'Sunny puts his paw in Cosmica\'s hand. Neilu whispers, "There are two golden retrievers now."',
  },
  {
    id: 'momo', name: 'Momo', species: 'puppy', speciesName: 'Puppy', pronoun: 'she',
    personality: 'Small, round, alert. Hears a leaf fall from three fields away and must report it.',
    ability: 'listen',
    look: {
      body: { w: 34, h: 20, color: '#f4efe1', belly: '#faf6ec', pattern: 'patches', patternColor: '#c9a57a' },
      head: { r: 13, color: '#f4efe1', muzzle: '#faf6ec' },
      ears: { type: 'floppy', color: '#c9a57a', inner: '#c9a57a' },
      tail: { type: 'curl', color: '#f4efe1' },
      legs: { len: 9, w: 6, color: '#f4efe1', paw: '#e8dcc2' }, nose: '#2a211c',
    },
    home: { x: 1750, y: 1180, roam: 160 }, food: 'a tiny dew-drop dumpling',
    facts: [
      'Puppies are born with their eyes and ears sealed; they open at around two weeks old.',
      'Young puppies can sleep up to eighteen hours a day. Growing is hard work.',
      'Dogs hear sounds at much higher pitches than people can.',
    ],
    pet: ['Momo tries to lick Cosmica\'s nose and misses, licking the air with total commitment.', 'Momo falls asleep mid-pat, tongue slightly out.'],
    feed: ['Momo eats the dumpling in one bite and then searches the grass for more, just in case.', 'Momo eats, hiccups, and looks deeply surprised by her own body.'],
    play: ['Momo pounces on Neilu\'s shoelace and growls a growl the size of a teaspoon.', 'Momo chases her own tail, catches it, and has no idea what to do next.'],
    walk: 'Momo bounces along, stopping every few metres to tilt her head at sounds only she can hear.',
    choose: 'Momo yips once and sits very straight, like she has been given a job. She has.',
  },
  {
    id: 'pani', name: 'Pani', species: 'axolotl', speciesName: 'Axolotl', pronoun: 'she',
    personality: 'Perpetually smiling. Floats through life (literally) with gentle curiosity.',
    ability: 'swim',
    look: {
      body: { w: 40, h: 14, color: '#f2b6c1', belly: '#f8d3da', pattern: 'none' },
      head: { r: 12, color: '#f2b6c1' },
      ears: { type: 'gills', color: '#e07a8f', inner: '#f2a0b0' },
      tail: { type: 'fin', color: '#f2b6c1', tip: '#f8d3da' },
      legs: { len: 5, w: 4, color: '#f2b6c1', paw: '#f2b6c1' }, nose: '#f2b6c1', eye: '#2a211c', bubble: true,
    },
    home: { x: 1780, y: 1720, roam: 60 }, food: 'a starlit shrimp (imaginary, delicious)',
    facts: [
      'Axolotls can regrow lost limbs, and even repair parts of their heart and brain.',
      'They keep their baby features, like the frilly external gills, their whole lives. Scientists call this neoteny.',
      'Wild axolotls live only in the lake and canal system of Xochimilco, in Mexico City, where they are critically endangered.',
    ],
    pet: ['Pani presses her face against the bubble where Cosmica\'s finger is. She is smiling. She is always smiling.', 'Pani does a slow loop inside her bubble, gills waving like little pink ferns.'],
    feed: ['Pani gulps the starlit shrimp with a tiny "pop" and glows faintly.', 'Pani misses the shrimp, turns around, misses it again, then catches it with great pride.'],
    play: ['Neilu wiggles his fingers outside the bubble. Pani follows them in perfect circles.', 'Pani blows a tiny bubble inside her bubble. Neilu has to sit down for a minute.'],
    walk: 'Pani floats beside them in her shimmering water bubble, bobbing like a happy pink lantern.',
    choose: 'Pani\'s bubble drifts up to Cosmica and stays there, softly glowing. Decided.',
  },
  {
    id: 'pebble', name: 'Pebble', species: 'babyGoat', speciesName: 'Baby goat', pronoun: 'she',
    personality: 'Fearless and loud. Every rock is a mountain, every mountain is a stage.',
    ability: 'climb',
    look: {
      body: { w: 40, h: 23, color: '#f4efe1', belly: '#faf6ec', pattern: 'patches', patternColor: '#8b9287' },
      head: { r: 12, color: '#f4efe1', muzzle: '#faf6ec', longMuzzle: true },
      ears: { type: 'goat', color: '#e8dcc2', inner: '#e8b4a6' },
      tail: { type: 'flick', color: '#f4efe1' },
      legs: { len: 19, w: 5, color: '#f4efe1', paw: '#5b4636' }, nose: '#c9a59a', horns: true, eye: '#8a6a2a',
    },
    home: { x: 2750, y: 1400, roam: 140 }, food: 'a crunchy rainbow clover',
    facts: [
      'Baby goats, called kids, can stand within minutes of being born.',
      'Goats have rectangular pupils, which give them a very wide view of the world around them.',
      'Happy kids do a jump called a "pronk": all four feet leave the ground at once.',
    ],
    pet: ['Pebble headbutts Cosmica\'s hand very gently, which is a compliment.', 'Pebble tries to climb onto Neilu. She succeeds. He is now a rock.'],
    feed: ['Pebble eats the clover, then tries to eat Neilu\'s sleeve for dessert.', 'Pebble crunches loudly and bleats with her mouth full.'],
    play: ['Pebble pronks straight up, all four hooves at once, three times in a row.', 'Pebble climbs a stump and announces herself queen of it.'],
    walk: 'Pebble hops on every rock along the way and yells about it.',
    choose: 'Pebble leaps onto a stump next to Cosmica and bleats triumphantly. Contract signed.',
  },
  {
    id: 'dudh', name: 'Dudh', species: 'calf', speciesName: 'Baby calf', pronoun: 'he',
    personality: 'Calm, curious, a gentle giant-in-training. Feels the world through his hooves.',
    ability: 'resonance',
    look: {
      body: { w: 50, h: 29, color: '#faf6ec', belly: '#faf6ec', pattern: 'patches', patternColor: '#2a2a26' },
      head: { r: 15, color: '#faf6ec', muzzle: '#e8b4a6', longMuzzle: true },
      ears: { type: 'small', color: '#2a2a26', inner: '#e8b4a6' },
      tail: { type: 'tuft', color: '#faf6ec', tip: '#2a2a26' },
      legs: { len: 19, w: 7, color: '#faf6ec', paw: '#3c2e24' }, nose: '#c98a80',
    },
    home: { x: 2900, y: 1000, roam: 120 }, food: 'a bundle of sweet sunrise hay',
    facts: [
      'Cows can see almost all the way around themselves without turning their heads.',
      'Calves can usually stand within an hour of being born.',
      'Cattle form close friendships, and studies suggest they are calmer when they are with a preferred companion.',
    ],
    pet: ['Dudh closes his eyes and leans into the scratch behind his ear, making a tiny "mm".', 'Dudh licks Neilu\'s whole hand with a very large, very sincere tongue.'],
    feed: ['Dudh chews the sunrise hay slowly and thoughtfully, like he is reviewing it.', 'Dudh eats, then rests his big head on Cosmica\'s shoulder.'],
    play: ['Dudh does a clumsy little gallop and stops, surprised by his own speed.', 'Dudh and Neilu have a staring contest. Dudh wins by simply not caring.'],
    walk: 'Dudh ambles along, every so often pausing to stamp a hoof and listen to the ground.',
    choose: 'Dudh moos once, softly, right next to Cosmica, and does not leave her side again.',
  },
  {
    id: 'comet', name: 'Comet', species: 'babyHorse', speciesName: 'Foal', pronoun: 'she',
    personality: 'All legs, all speed, all heart. Wants to see what is over every hill.',
    ability: 'scout',
    look: {
      body: { w: 54, h: 27, color: '#9a5b3a', belly: '#b07050', pattern: 'blaze' },
      head: { r: 13, color: '#9a5b3a', muzzle: '#b98a6a', longMuzzle: true },
      ears: { type: 'pointy', color: '#8a4f30', inner: '#c98a70' },
      tail: { type: 'horse', color: '#3c2a22' },
      legs: { len: 27, w: 6, color: '#9a5b3a', paw: '#2a211c' }, nose: '#5b3a2a', mane: '#3c2a22',
    },
    home: { x: 2350, y: 1550, roam: 260 }, food: 'a star-apple, still warm from the sky',
    facts: [
      'Foals can usually stand and walk within a couple of hours of being born.',
      'A foal\'s legs are already close to their adult length at birth, which is why they look so long and wobbly.',
      'Horses can doze standing up by locking their legs, though they lie down for deep sleep.',
    ],
    pet: ['Comet nuzzles Cosmica\'s hair and breathes warm air on her cheek.', 'Comet tries to sit like a dog because she saw a dog do it. It does not go well. She is proud anyway.'],
    feed: ['Comet crunches the star-apple, and her tail swishes in tiny happy flicks.', 'Comet eats from Cosmica\'s flat palm, whiskers tickling.'],
    play: ['Comet races Neilu across the paddock and waits for him at the end, looking smug.', 'Comet bucks, spins and gallops a full loop out of pure joy.'],
    walk: 'Comet trots ahead, circles back, trots ahead again, as if showing them the way.',
    choose: 'Comet trots one victory lap and stops right beside Cosmica, tossing her mane.',
  },
  {
    id: 'ember', name: 'Ember', species: 'redPanda', speciesName: 'Red panda', pronoun: 'he',
    personality: 'Shy but mischievous. Spends most of his life in trees and most of it judging people.',
    ability: 'branch',
    look: {
      body: { w: 42, h: 21, color: '#b5502b', belly: '#3a2a22', pattern: 'none' },
      head: { r: 14, color: '#b5502b', muzzle: '#faf6ec', mask: 'redPanda' },
      ears: { type: 'pointy', color: '#faf6ec', inner: '#b5502b' },
      tail: { type: 'ringed', color: '#b5502b', tip: '#7a3a20' },
      legs: { len: 10, w: 7, color: '#3a2a22', paw: '#2a211c' }, nose: '#2a211c',
    },
    home: { x: 900, y: 1500, roam: 90 }, food: 'a bundle of dreamy bamboo leaves',
    facts: [
      'Red pandas are not closely related to giant pandas. They have their own family, Ailuridae.',
      'They have a "false thumb", an extended wrist bone that helps them grip bamboo.',
      'On cold days red pandas wrap their long, ringed tails around themselves like a blanket.',
    ],
    pet: ['Ember allows one pat, then stands on his hind legs with his arms up, the famous red panda "I am very big" pose.', 'Ember curls his tail around Cosmica\'s wrist like a bracelet.'],
    feed: ['Ember nibbles the bamboo leaf by leaf, making a careful little pile of stems.', 'Ember eats with both paws, very fast, like someone might take it.'],
    play: ['Ember climbs Neilu like a tree, sits on his head, and refuses to come down.', 'Ember chases a falling leaf and does a tumble that might have been on purpose.'],
    walk: 'Ember follows along the branches when there are trees, and along the ground, sulkily, when there are not.',
    choose: 'Ember climbs onto Cosmica\'s shoulder and wraps his tail around her neck like a scarf. Very warm. Very decided.',
  },
  {
    id: 'ripple', name: 'Ripple', species: 'otter', speciesName: 'Baby otter', pronoun: 'she',
    personality: 'Playful, chatty, always holding something. Loves water more than anything.',
    ability: 'retrieve',
    look: {
      body: { w: 46, h: 17, color: '#7a5a40', belly: '#c9a57a', pattern: 'none' },
      head: { r: 12, color: '#7a5a40', muzzle: '#e8d3b4', mask: 'otter' },
      ears: { type: 'tiny', color: '#6a4a33', inner: '#6a4a33' },
      tail: { type: 'flat', color: '#6a4a33' },
      legs: { len: 6, w: 6, color: '#6a4a33', paw: '#4a3424' }, nose: '#2a211c',
    },
    home: { x: 1700, y: 1600, roam: 80 }, food: 'a shell full of moonfish',
    facts: [
      'Sea otter pups are so fluffy they cannot dive at first; they float on the water like corks.',
      'Sea otters sometimes hold paws while they sleep so they don\'t drift apart.',
      'Sea otters have the densest fur of any animal: up to a million hairs in a single square inch.',
    ],
    pet: ['Ripple squeaks and rolls onto her back so Cosmica can pat her round tummy.', 'Ripple grabs Neilu\'s hand with both paws and does not let go. Neilu has to sit down. He is emotional.'],
    feed: ['Ripple puts the moonfish on her tummy like a table and eats it lying down.', 'Ripple cracks the shell on a stone with great skill and squeaks at the result.'],
    play: ['Ripple slides down the muddy bank on her belly, scrambles up, and does it again.', 'Ripple juggles a pebble between her paws and stares at it as if it holds the secrets of the universe.'],
    walk: 'Ripple scampers along with a pebble she has decided is hers forever.',
    choose: 'Ripple grabs Cosmica\'s fingers in both little paws and holds on. Otters hold hands with the ones they don\'t want to drift away from.',
  },
  {
    id: 'saffron', name: 'Saffron', species: 'fennec', speciesName: 'Fennec fox', pronoun: 'she',
    personality: 'Tiny, quick, enormous ears. Hears your thoughts. (Probably.)',
    ability: 'hearing',
    look: {
      body: { w: 32, h: 17, color: '#e3c494', belly: '#f4efe1', pattern: 'none' },
      head: { r: 11, color: '#e3c494', muzzle: '#f4efe1', longMuzzle: true },
      ears: { type: 'huge', color: '#e3c494', inner: '#f2d4b4' },
      tail: { type: 'bushy', color: '#e3c494', tip: '#3c2e24' },
      legs: { len: 11, w: 5, color: '#e3c494', paw: '#d4b07a' }, nose: '#2a211c',
    },
    home: { x: 2950, y: 1700, roam: 110 }, food: 'a warm sand-cake with honey',
    facts: [
      'The fennec is the smallest fox in the world, but its ears can be about 15 cm long.',
      'Those huge ears release heat in the desert and can hear insects moving underground.',
      'Thick fur on the soles of their feet protects them from hot sand.',
    ],
    pet: ['Saffron\'s ears fold flat with happiness. She makes a sound like a squeaky toy.', 'Saffron lets Cosmica scratch behind one giant ear, then presents the other one.'],
    feed: ['Saffron snatches the sand-cake and zips away to eat it in private.', 'Saffron eats, then rolls in the sand to celebrate.'],
    play: ['Saffron pounces into the sand, nose-first, and comes up with a mouthful of nothing, delighted.', 'Saffron zooms in circles around Neilu until he is dizzy.'],
    walk: 'Saffron trots at Cosmica\'s heels, ears swivelling like little satellite dishes.',
    choose: 'Saffron sits at Cosmica\'s feet and both ears turn towards her and stay there.',
  },
  {
    id: 'thimble', name: 'Thimble', species: 'hedgehog', speciesName: 'Hedgehog', pronoun: 'he',
    personality: 'Small, round, brave in a quiet way. Fits anywhere. Snuffles a lot.',
    ability: 'tiny',
    look: {
      body: { w: 30, h: 20, color: '#8b7a66', belly: '#e8dcc2', pattern: 'spines', patternColor: '#5b4f43' },
      head: { r: 10, color: '#e8dcc2', muzzle: '#f4efe1', longMuzzle: true },
      ears: { type: 'tiny', color: '#d4c4a8', inner: '#e8b4a6' },
      tail: { type: 'none', color: '#8b7a66' },
      legs: { len: 4, w: 5, color: '#c9b49a', paw: '#c9b49a' }, nose: '#2a211c',
    },
    home: { x: 600, y: 1150, roam: 70 }, food: 'a single perfect blackberry',
    facts: [
      'An adult hedgehog has around five to seven thousand spines.',
      'Baby hedgehogs, called hoglets, are born with soft spines under a layer of skin, so the birth is safe for their mother.',
      'Hedgehogs sometimes "self-anoint": they froth new smells onto their spines. Nobody is completely sure why.',
    ],
    pet: ['Thimble lets Cosmica stroke his spines the right way. They are softer than they look.', 'Thimble curls into a ball when Neilu reaches over, then slowly uncurls one eye at a time.'],
    feed: ['Thimble eats the blackberry and is now purple. He does not know this.', 'Thimble snuffles happily at the berry for a whole minute before eating it.'],
    play: ['Thimble rolls down a tiny slope in a ball and uncurls at the bottom, dizzy.', 'Thimble investigates Neilu\'s shoe and falls asleep inside it.'],
    walk: 'Thimble trundles along at surprising speed, nose working constantly.',
    choose: 'Thimble climbs into Cosmica\'s cupped hands and goes to sleep. That\'s a yes.',
  },
  {
    id: 'fern', name: 'Fern', species: 'fawn', speciesName: 'Baby deer', pronoun: 'she',
    personality: 'Gentle and watchful. Wild things trust her, and soon so will you.',
    ability: 'gentle',
    look: {
      body: { w: 46, h: 23, color: '#b98352', belly: '#f4efe1', pattern: 'spots', patternColor: '#faf6ec' },
      head: { r: 12, color: '#b98352', muzzle: '#e8d3b4', longMuzzle: true },
      ears: { type: 'long', color: '#b98352', inner: '#f2d4c4' },
      tail: { type: 'short', color: '#f4efe1' },
      legs: { len: 25, w: 5, color: '#b98352', paw: '#3c2e24' }, nose: '#2a211c',
    },
    home: { x: 500, y: 850, roam: 140 }, food: 'a sprig of silver mint',
    facts: [
      'A fawn\'s white spots look like dappled sunlight on the forest floor, so she can hide in plain sight.',
      'Very young fawns have almost no scent, which helps keep them safe.',
      'Mother deer often leave fawns hidden in tall grass while they feed nearby. The fawn isn\'t lost; it\'s waiting.',
    ],
    pet: ['Fern steps closer, slowly, and rests her soft nose in Cosmica\'s palm.', 'Fern sniffs Neilu\'s hair for a long time. He holds very still. It\'s the stillest he has ever been.'],
    feed: ['Fern nibbles the silver mint delicately, ears twitching.', 'Fern eats, then gives Cosmica\'s cheek a tiny, ticklish nose-boop.'],
    play: ['Fern does a little spring into the air, all four legs straight, then pretends it didn\'t happen.', 'Fern plays hide-and-seek in the tall grass. She is very, very good at it.'],
    walk: 'Fern walks beside Cosmica, matching her steps exactly.',
    choose: 'Fern folds her long legs and lies down beside Cosmica, calm as a held breath.',
  },
  {
    id: 'mochi', name: 'Mochi', species: 'bunny', speciesName: 'Bunny', pronoun: 'she',
    personality: 'Soft, round, busy. Always digging somewhere she shouldn\'t.',
    ability: 'burrow',
    look: {
      body: { w: 30, h: 22, color: '#b8a89a', belly: '#f4efe1', pattern: 'none' },
      head: { r: 11, color: '#b8a89a', muzzle: '#f4efe1' },
      ears: { type: 'long', color: '#b8a89a', inner: '#e8b4a6' },
      tail: { type: 'pom', color: '#faf6ec' },
      legs: { len: 6, w: 7, color: '#b8a89a', paw: '#f4efe1' }, nose: '#d48a8a',
    },
    home: { x: 2600, y: 1250, roam: 90 }, food: 'a crisp moon-carrot',
    facts: [
      'Happy rabbits do a "binky": a jump with a twist in the air.',
      'A rabbit\'s teeth never stop growing; chewing keeps them the right length.',
      'Rabbits can see nearly all the way around themselves, but have a small blind spot right in front of their nose.',
    ],
    pet: ['Mochi flattens herself like a loaf and grinds her teeth softly, which means bliss.', 'Mochi nose-boops Neilu\'s hand eleven times very fast.'],
    feed: ['Mochi eats the moon-carrot from the tip down, crunch crunch crunch, ears twitching with each bite.', 'Mochi takes the carrot and runs to eat it under Neilu\'s legs, for safety.'],
    play: ['Mochi does a binky so big she lands facing the wrong way.', 'Mochi digs a small hole, inspects it, and fills it back in. A job well done.'],
    walk: 'Mochi hops along in little bursts, stopping to sniff and dig a test hole now and then.',
    choose: 'Mochi does the biggest binky of her life and lands right in Cosmica\'s arms.',
  },
];

export function getAnimal(id: string | null | undefined) {
  return ANIMALS.find((a) => a.id === id);
}
