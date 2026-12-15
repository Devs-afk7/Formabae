import type { Conversation } from '../../core/Dialogue';

/** Interactable things in the First Lily Field and Willowbrook Trail. */
export const meadowStone: Conversation = {
  id: 'meadow_symbol_stone',
  start: 's1',
  nodes: {
    s1: { speaker: 'narration', text: 'A moss-soft standing stone. Someone carved two small stars into it, joined by one golden thread.', next: 's2' },
    s2: { speaker: 'neilu', text: 'Cosmilu, look! I think I know what it means.', expr: 'happy', next: 's3' },
    s3: { speaker: 'cosmica', text: 'Go on.', expr: 'smug', next: 's4' },
    s4: { speaker: 'neilu', text: 'This is where the snacks are buried. Two stars. Two snacks. One for each of us.', expr: 'thinking', next: 's5' },
    s5: { speaker: 'cosmica', text: 'Chup. Look, the carving is worn smooth. It\'s older than this whole field.', expr: 'thinking', next: 's6' },
    s6: { speaker: 'cosmica', text: 'And the gold isn\'t paint. It\'s… glowing. A little.', expr: 'surprised', next: 's7' },
    s7: { speaker: 'neilu', text: 'Okay, that\'s much less snack-related. I\'m slightly scared now.', expr: 'teary' },
  },
};

export const meadowPhoto: Conversation = {
  id: 'meadow_photo',
  start: 'p1',
  nodes: {
    p1: { speaker: 'narration', text: 'Half-hidden in the lilies: an old photograph, curled at the corners and warm as if someone had just been holding it.', next: 'p2' },
    p2: { speaker: 'narration', text: 'It shows a lake at sunset. A tree. A wooden bench under it, and two blurry figures sitting very close.', next: 'p3' },
    p3: { speaker: 'cosmica', text: 'Who leaves a photo in the middle of nowhere?', expr: 'thinking', next: 'p4' },
    p4: { speaker: 'neilu', text: 'Those two look comfortable. That bench looks comfortable. I want to be on that bench.', expr: 'smile', next: 'p5' },
    p5: { speaker: 'cosmica', text: 'There\'s writing on the back. Mostly faded. "…wait for you at the…" and then nothing.', expr: 'thinking', next: 'p6' },
    p6: { speaker: 'cosmica', text: 'Keep it. It feels like it matters.', expr: 'neutral', set: { hasBenchPhoto: true } },
  },
};

export const meadowCarving: Conversation = {
  id: 'meadow_tree_carving',
  start: 'c1',
  nodes: {
    c1: { speaker: 'narration', text: 'Low on the trunk, someone has carved letters into the bark, softened by years of rain.', next: 'c2' },
    c2: { speaker: 'cosmica', text: '"You have been here before."', expr: 'surprised', next: 'c3' },
    c3: {
      speaker: 'neilu',
      text: 'That\'s a weird thing to write on a tree.',
      expr: 'thinking',
      next: 'c4',
    },
    c4: {
      speaker: 'cosmica',
      text: '',
      choices: [
        { text: '"Have we, though?"', next: 'c5', set: { carvingReaction: 'wonder' } },
        { text: '"Probably some tourist."', next: 'c7', set: { carvingReaction: 'skeptic' } },
      ],
    },
    c5: { speaker: 'cosmica', text: 'Have we, though? This place does feel… familiar. Like a song you can\'t name.', expr: 'thinking', next: 'c6' },
    c6: { speaker: 'neilu', text: 'If we had, I\'d remember. I remember everything about being with you.', expr: 'blush', next: 'c6b' },
    c6b: { speaker: 'cosmica', text: 'You forgot your own shoes last week.', expr: 'smug', next: 'c6c' },
    c6c: { speaker: 'neilu', text: 'Everything important.', expr: 'pout' },
    c7: { speaker: 'cosmica', text: 'Probably some tourist with a knife and too many feelings.', expr: 'smug', next: 'c8' },
    c8: { speaker: 'neilu', text: 'There are no tourists. There\'s no anything. There\'s just us and a lot of flowers.', expr: 'thinking', next: 'c9' },
    c9: { speaker: 'cosmica', text: '…Okay. That\'s a point. Don\'t let it go to your head.', expr: 'pout' },
  },
};

export const brookSignpost: Conversation = {
  id: 'brook_signpost',
  start: 'b1',
  nodes: {
    b1: { speaker: 'narration', text: 'A crooked signpost with four arms. Every place name has been scraped off, carefully, letter by letter.', next: 'b2' },
    b2: { speaker: 'neilu', text: 'Cosmilu, look! I found something. A sign that tells you absolutely nothing.', expr: 'happy', next: 'b3' },
    b3: { speaker: 'neilu', text: 'For my calculations, we should follow all four directions at once. I\'ll take two.', expr: 'thinking', next: 'b4' },
    b4: { speaker: 'cosmica', text: 'U dumb. Chup.', expr: 'smug', next: 'b5' },
    b5: { speaker: 'cosmica', text: 'Look at the east arm. Under the scratches, there\'s a pressed line, like a ruler was used. Someone drew this sign. Like a map.', expr: 'thinking', next: 'b6' },
    b6: { speaker: 'cosmica', text: 'Someone who makes maps scraped their own names off.', expr: 'surprised', next: 'b7' },
    b7: { speaker: 'neilu', text: 'That\'s… actually really creepy. Okay. East. Together. Hands, please.', expr: 'teary', set: { sawBlankSign: true } },
  },
};

export const brookFog: Conversation = {
  id: 'brook_fog',
  start: 'f0',
  nodes: {
    f0: {
      speaker: 'narration',
      text: 'The little compass in Cosmica\'s pocket begins to turn, and turn, and settles pointing straight into the fog.',
      if: { all: [{ flag: 'foundCompass' }, { flag: 'sawBlankSign' }] },
      else: 'f1',
      next: 'l2',
    },
    l2: { speaker: 'cosmica', text: 'It wants us to go in.', expr: 'thinking', next: 'l3' },
    l3: { speaker: 'neilu', text: 'This compass is very pushy for a compass.', expr: 'pout', next: 'l4' },
    l4: { speaker: 'neilu', text: '…Hold my hand tighter. Not because I\'m scared. Because of… the fog. Being foggy.', expr: 'shy', next: 'l5' },
    l5: { speaker: 'narration', text: 'As they step closer, the fog thins and curls away, as if it had only been waiting to be asked.', cue: 'liftFog', set: { sanctuaryOpen: true } },
    f1: { speaker: 'narration', text: 'A wall of pale fog rolls across the trail. Somewhere inside it, an animal calls. Then another.', next: 'f2' },
    f2: { speaker: 'neilu', text: 'Is that… a puppy? Several puppies? Cosmilu, there are puppies in the fog.', expr: 'surprised', next: 'f3' },
    f3: {
      speaker: 'cosmica',
      text: 'We can\'t see a thing. Let\'s look around here first; maybe it clears.',
      expr: 'thinking',
      variants: [
        { when: { flag: 'foundCompass' }, text: 'The compass needle keeps twitching towards it. Maybe there\'s something else on this trail we\'re meant to see first.' },
        { when: { flag: 'sawBlankSign' }, text: 'That signpost pointed this way, before someone scraped it. Something here must be the key.' },
      ],
    },
  },
};

export const brookStones: Conversation = {
  id: 'brook_stepping_stones',
  start: 's1',
  nodes: {
    s1: { speaker: 'narration', text: 'Flat stepping stones cross the brook. On the middle one, a tiny brass compass, its needle pointing not north, but at Cosmica.', next: 's2' },
    s2: { speaker: 'neilu', text: 'It\'s broken.', expr: 'thinking', next: 's3' },
    s3: { speaker: 'cosmica', text: 'Or it knows something we don\'t.', expr: 'smug', next: 's4' },
    s4: { speaker: 'neilu', text: 'It definitely knows something I don\'t. Most things do.', expr: 'shy', next: 's5' },
    s5: { speaker: 'cosmica', text: 'That\'s the glint we saw from the field. Brass catching the light.', expr: 'thinking', next: 's6' },
    s6: { speaker: 'neilu', text: 'We followed a shiny thing across a whole field. Like magpies. Very romantic magpies.', expr: 'happy', set: { foundCompass: true } },
  },
};
