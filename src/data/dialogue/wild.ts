import type { Conversation } from '../../core/Dialogue';

export const wildwoodArrival: Conversation = {
  id: 'wildwood_arrival',
  start: 'w1',
  nodes: {
    w1: { speaker: 'narration', text: 'The wood closes over them like a green roof. Light comes down in coins.', next: 'w2' },
    w2: { speaker: 'neilu', text: 'It\'s very… quiet. In a nice way. Mostly a nice way. Seventy percent nice.', expr: 'shy', next: 'w3' },
    w3: {
      speaker: 'companion',
      text: 'Their companion presses close to Cosmica\'s ankles, ears up, listening to the trees.',
      variants: [
        { when: { companion: 'sunny' }, text: 'Sunny bounds ahead, comes back, bounds ahead again. He has decided the wood is a friend.' },
        { when: { companion: 'meownie' }, text: 'Meownie walks the exact centre of the path, tail high, as though she owns the forest. She might.' },
        { when: { companion: 'bhalu' }, text: 'Bhalu sniffs the trees with deep professional interest. Bears know woods.' },
        { when: { companion: 'pani' }, text: 'Pani\'s bubble glows a soft pink in the shade, like a lantern someone forgot to put out.' },
        { when: { companion: 'ember' }, text: 'Ember is already in the branches above them, keeping pace, very pleased to be home-ish.' },
      ],
      next: 'w4',
    },
    w4: { speaker: 'cosmica', text: 'Hold my hand properly. If you get lost in here I\'m not coming back for you.', expr: 'smug', next: 'w5' },
    w5: { speaker: 'neilu', text: 'You would, though.', expr: 'smile', next: 'w6' },
    w6: { speaker: 'cosmica', text: '…Chup.', expr: 'blush', set: { wildwoodArrived: true } },
  },
};

export const woodSurveyMarker: Conversation = {
  id: 'wood_survey_marker',
  start: 's1',
  nodes: {
    s1: { speaker: 'narration', text: 'A stone survey post. Its brass plate is mostly covered in moss.', next: 's2' },
    s2: { speaker: 'neilu', text: 'Cosmilu, look! A clue! I\'ll clean it. With my sleeve. My good sleeve.', expr: 'happy', next: 's3' },
    s3: { speaker: 'narration', text: 'Under the moss: "HOLLOWMERE — 2 MILES — EAST". And below, smaller, scratched by hand: "if it\'s still there".', next: 's4' },
    s4: { speaker: 'cosmica', text: 'Hollowmere. A place. Someone measured how far it is, and then wasn\'t sure it would still exist.', expr: 'thinking', next: 's5' },
    s5: { speaker: 'neilu', text: 'How does a place stop existing? It\'s a place. It\'s… placed.', expr: 'thinking', next: 's6' },
    s6: { speaker: 'cosmica', text: 'That\'s actually a good question. Don\'t get used to it.', expr: 'smug', set: { knowsHollowmere: true } },
  },
};

export const woodFairyRing: Conversation = {
  id: 'wood_fairy_ring',
  start: 'n0',
  nodes: {
    n0: {
      speaker: 'narration',
      text: 'After dark, the ring of mushrooms glows a soft sea-green. In the very centre, where nothing glows, the moss has been pressed into a shape: two stars, joined by a line.',
      if: { phase: ['evening', 'night'] },
      else: 'd1',
      next: 'n1',
    },
    n1: { speaker: 'cosmica', text: 'The same symbol as the stone in the lily field.', expr: 'surprised', next: 'n2' },
    n2: { speaker: 'neilu', text: 'Okay. Okay okay okay. Either this is a very organised forest, or someone is leaving us messages.', expr: 'teary', next: 'n3' },
    n3: { speaker: 'cosmica', text: 'Or leaving them for someone else, and we keep finding them.', expr: 'thinking', set: { sawRingAtNight: true } },
    d1: { speaker: 'narration', text: 'A perfect ring of pale mushrooms in a hidden clearing. In daylight they look ordinary. Almost too ordinary.', next: 'd2' },
    d2: { speaker: 'neilu', text: 'In stories, if you step inside a fairy ring, you dance for a hundred years.', expr: 'thinking', next: 'd3' },
    d3: { speaker: 'cosmica', text: 'You can\'t dance for one song.', expr: 'smug', next: 'd4' },
    d4: { speaker: 'neilu', text: 'I can dance for one song if it\'s with you.', expr: 'blush', next: 'd5' },
    d5: { speaker: 'cosmica', text: '…Maybe come back when it\'s dark. Things look different here at night, I think.', expr: 'blush', set: { sawRingByDay: true } },
  },
};

export const fallsViewpoint: Conversation = {
  id: 'falls_viewpoint',
  start: 'v1',
  nodes: {
    v1: { speaker: 'narration', text: 'From the rocks you can see the whole valley: the falls, the river, and far off, blue mountains stacked like paper.', next: 'v2' },
    v2: {
      speaker: 'neilu',
      text: 'If I had a chair, I would sit here for a hundred years.',
      expr: 'smile',
      variants: [{ when: { flag: 'usedChairs' }, text: 'We should put the chairs here. This is a chair kind of view.' }],
      next: 'v3',
    },
    v3: { speaker: 'cosmica', text: 'You do have a chair. Two. You\'ve been carrying them all day.', expr: 'smug', if: { not: { flag: 'usedChairs' } }, next: 'v4' },
    v4: { speaker: 'neilu', text: 'I forgot I was carrying them. That\'s how strong I am.', expr: 'happy', set: { sawViewpoint: true } },
  },
};

export const fallsRails: Conversation = {
  id: 'falls_rails',
  start: 'r1',
  nodes: {
    r1: { speaker: 'narration', text: 'Past the last trees, two rusted rails run east and vanish into tall grass. Far down the line, the roof of a small station sags against the sky.', next: 'r2' },
    r2: {
      speaker: 'cosmica',
      text: 'A railway. It ends in a circle on that map piece… this must be it.',
      expr: 'surprised',
      if: { hasItem: 'mapFragmentStation' },
      else: 'r2b',
      next: 'r3',
    },
    r2b: { speaker: 'cosmica', text: 'Hollowmere must be down there. Whatever is left of it.', expr: 'thinking', if: { flag: 'knowsHollowmere' }, else: 'r2c', next: 'r3' },
    r2c: { speaker: 'cosmica', text: 'An old station. Out here, in the middle of nothing.', expr: 'thinking', next: 'r3' },
    r3: { speaker: 'neilu', text: 'The light is going strange over there. Like an old photo.', expr: 'thinking', next: 'r4' },
    r4: { speaker: 'cosmica', text: 'Let\'s rest first. Whatever is in there has waited this long.', expr: 'neutral', set: { sawRails: true } },
  },
};
