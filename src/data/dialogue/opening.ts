import type { Conversation } from '../../core/Dialogue';

/** Narration over the opening camera descent. */
export const openingNarration: Conversation = {
  id: 'opening_narration',
  start: 'n1',
  nodes: {
    n1: { speaker: 'narration', text: 'White lilies, as far as anyone could see.', next: 'n2' },
    n2: { speaker: 'narration', text: 'No road behind her. No memory of arriving. Only the wind, and the feeling of having been somewhere just a moment ago.', next: 'n3' },
    n3: { speaker: 'cosmica', text: '…Where is this?', expr: 'thinking' },
  },
};

/** Neilu has appeared among the lilies. */
export const openingMeeting: Conversation = {
  id: 'opening_meeting',
  start: 'm1',
  nodes: {
    m1: { speaker: 'neilu', text: 'Oh! Hello. I mean… hi. I mean—', expr: 'surprised', next: 'm2' },
    m2: { speaker: 'cosmica', text: 'You said hello twice.', expr: 'smug', next: 'm3' },
    m3: { speaker: 'neilu', text: 'It felt important both times.', expr: 'blush', next: 'm4' },
    m4: {
      speaker: 'cosmica',
      text: '',
      choices: [
        { text: '"Neilu? What are you doing here?"', next: 'a1', set: { openingTone: 'warm' } },
        { text: '"Do I know you, stranger?"', next: 'b1', set: { openingTone: 'tease' } },
        { text: '"K herya?"', next: 'c1', set: { openingTone: 'kherya' } },
      ],
    },
    // — warm
    a1: { speaker: 'cosmica', text: 'Neilu? What are you doing here?', expr: 'surprised', next: 'a2' },
    a2: { speaker: 'neilu', text: 'I was going to ask you that. One second I was… somewhere. Then: lilies. Very many lilies.', expr: 'thinking', next: 'a3' },
    a3: { speaker: 'cosmica', text: 'Same. It\'s like waking up in the middle of a sentence.', expr: 'thinking', next: 'join' },
    // — tease
    b1: { speaker: 'cosmica', text: 'Do I know you, stranger?', expr: 'smug', next: 'b2' },
    b2: { speaker: 'neilu', text: 'Stranger? Cosmilu. It\'s me. Your golden retriever.', expr: 'pout', next: 'b3' },
    b3: { speaker: 'cosmica', text: 'Hmm. You do have the face of one.', expr: 'happy', next: 'b4' },
    b4: { speaker: 'neilu', text: 'I\'m choosing to take that as a compliment.', expr: 'shy', next: 'join' },
    // — K herya?
    c1: { speaker: 'cosmica', text: 'K herya?', expr: 'smug', next: 'c2' },
    c2: { speaker: 'neilu', text: 'Kei haina.', expr: 'shy', set: { keiHaina: 1 }, next: 'c3' },
    c3: { speaker: 'cosmica', text: 'You were staring.', expr: 'smile', next: 'c4' },
    c4: { speaker: 'neilu', text: 'The lilies were staring. I was just… in the area.', expr: 'blush', next: 'join' },

    join: { speaker: 'cosmica', text: 'Do you remember how we got here?', expr: 'thinking', next: 'j2' },
    j2: { speaker: 'neilu', text: 'No. But I have a theory.', expr: 'thinking', next: 'j3' },
    j3: { speaker: 'cosmica', text: 'Oh no.', expr: 'smug', next: 'j4' },
    j4: { speaker: 'neilu', text: 'We were so cute that the universe made a whole field about it.', expr: 'happy', next: 'j5' },
    j5: {
      speaker: 'cosmica',
      text: '',
      choices: [
        { text: '"U dumb."', next: 'd1', set: { openingTheory: 'dumb' } },
        { text: '"…That\'s actually a little sweet."', next: 'e1', set: { openingTheory: 'sweet', softStart: true } },
      ],
    },
    d1: { speaker: 'cosmica', text: 'U dumb. Chup.', expr: 'smug', next: 'd2' },
    d2: { speaker: 'neilu', text: 'Peer-reviewed theory, by the way. I reviewed it. I\'m a peer.', expr: 'pout', next: 'glint' },
    e1: { speaker: 'cosmica', text: 'That\'s… okay. That was a little sweet.', expr: 'blush', next: 'e2' },
    e2: { speaker: 'neilu', text: 'I\'ll take a little.', expr: 'happy', next: 'glint' },

    glint: { speaker: 'narration', text: 'Far off, past the trees to the east, something flashes, like evening light on old glass.', next: 'g2' },
    g2: { speaker: 'cosmica', text: 'There. Do you see that? Something is shining over there.', expr: 'surprised', next: 'g3' },
    g3: { speaker: 'neilu', text: 'Then we go together.', expr: 'smile', cue: 'offerHand', next: 'g4' },
    g4: { speaker: 'neilu', text: '…If you want, I mean.', expr: 'shy', next: 'g5' },
    g5: {
      speaker: 'cosmica',
      text: 'Only so you don\'t get lost, Stewpid.',
      expr: 'smug',
      variants: [
        { when: { flag: 'softStart' }, text: 'Meownie Coonie wants to hold hands. Fine. Just this once.', expr: 'blush' },
        { when: { flag: 'openingTone', equals: 'kherya' }, text: 'You\'re still staring. Give me your hand before you walk into a tree.', expr: 'smile' },
      ],
      cue: 'holdHands',
      next: 'g7',
    },
    g7: { speaker: 'narration', text: 'Hand in hand, they step into the field.', set: { openingDone: true } },
  },
};
