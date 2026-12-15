/**
 * Constellations for stargazing. Star positions are normalised (0..1) within
 * the sky view. Real constellations keep their real shapes (simplified);
 * one is invented for this sky. Finding one: tap each of its stars.
 */
export interface Constellation {
  id: string;
  name: string;
  stars: [number, number][];
  lines: [number, number][];
  story: string;
  /** what they say when it is found */
  lines2: { speaker: 'cosmica' | 'neilu'; text: string; expr?: string }[];
}

export const CONSTELLATIONS: Constellation[] = [
  {
    id: 'orion', name: 'Orion, the hunter',
    stars: [[0.16, 0.22], [0.25, 0.2], [0.185, 0.35], [0.205, 0.352], [0.225, 0.355], [0.155, 0.5], [0.26, 0.49]],
    lines: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]],
    story: 'Three stars in a neat row make Orion\'s belt. Sailors and farmers have used it to find their way for thousands of years.',
    lines2: [
      { speaker: 'neilu', text: 'Orion\'s belt! That one I actually know. I\'m basically an astronomer.', expr: 'happy' },
      { speaker: 'cosmica', text: 'You know one belt.', expr: 'smug' },
    ],
  },
  {
    id: 'cassiopeia', name: 'Cassiopeia, the queen',
    stars: [[0.42, 0.14], [0.47, 0.22], [0.52, 0.15], [0.57, 0.23], [0.62, 0.13]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
    story: 'A bright, crooked "W". In the old myth, Cassiopeia was a queen so proud of her beauty that the gods placed her in the sky.',
    lines2: [
      { speaker: 'neilu', text: 'A queen who was very proud of how beautiful she was. Hmm. Reminds me of someone.', expr: 'smug' },
      { speaker: 'cosmica', text: 'Choose your next words very carefully.', expr: 'smug' },
      { speaker: 'neilu', text: '…Someone who is justified. Completely justified.', expr: 'shy' },
    ],
  },
  {
    id: 'dipper', name: 'The Big Dipper',
    stars: [[0.7, 0.32], [0.76, 0.3], [0.8, 0.36], [0.75, 0.39], [0.84, 0.28], [0.89, 0.24], [0.94, 0.25]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [1, 4], [4, 5], [5, 6]],
    story: 'Part of the Great Bear. Follow the two stars at the end of the bowl and they point towards the North Star.',
    lines2: [
      { speaker: 'cosmica', text: 'The two stars at the edge of the bowl point to the North Star. If you\'re ever lost, find this.', expr: 'thinking' },
      { speaker: 'neilu', text: 'If I\'m ever lost, I\'ll just find you.', expr: 'blush' },
    ],
  },
  {
    id: 'lyra', name: 'Lyra, the little harp',
    stars: [[0.33, 0.42], [0.35, 0.5], [0.39, 0.49], [0.37, 0.57], [0.41, 0.56]],
    lines: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]],
    story: 'A small harp with one of the brightest stars in the summer sky, Vega, at its top.',
    lines2: [
      { speaker: 'neilu', text: 'A harp. If I could play the harp I\'d play you something.', expr: 'smile' },
      { speaker: 'cosmica', text: 'You can\'t even whistle.', expr: 'smug' },
      { speaker: 'neilu', text: 'I can whistle on the inside.', expr: 'pout' },
    ],
  },
  {
    id: 'cygnus', name: 'Cygnus, the swan',
    stars: [[0.55, 0.38], [0.58, 0.47], [0.61, 0.56], [0.51, 0.5], [0.65, 0.44]],
    lines: [[0, 1], [1, 2], [3, 1], [1, 4]],
    story: 'Also called the Northern Cross. The swan flies along the Milky Way, its long neck stretched south.',
    lines2: [
      { speaker: 'cosmica', text: 'A swan, flying down the Milky Way.', expr: 'smile' },
      { speaker: 'neilu', text: 'Swans stay with one partner their whole lives. I read that somewhere. On a cereal box. Still counts.', expr: 'shy' },
    ],
  },
  {
    id: 'twoLanterns', name: 'The Two Lanterns',
    stars: [[0.8, 0.58], [0.86, 0.6]],
    lines: [[0, 1]],
    story: 'Two bright stars, very close, joined by a faint thread of light. They aren\'t on any star map either of them can remember.',
    lines2: [
      { speaker: 'neilu', text: 'Those two. They look like they\'re holding hands.', expr: 'thinking' },
      { speaker: 'cosmica', text: 'They\'re not on any map I know.', expr: 'thinking' },
      { speaker: 'neilu', text: 'Maybe they\'re new. Maybe they only show up when someone is looking for them.', expr: 'smile' },
      { speaker: 'cosmica', text: '…Why does that make me want to cry a little?', expr: 'teary' },
    ],
  },
];

/** Wishes on shooting stars. */
export const WISHES: { speaker: 'cosmica' | 'neilu'; text: string; expr?: string }[][] = [
  [{ speaker: 'neilu', text: 'Make a wish! Quick!', expr: 'happy' }, { speaker: 'cosmica', text: 'I did. Don\'t ask. If I tell you it won\'t come true.', expr: 'blush' }],
  [{ speaker: 'cosmica', text: 'Did you wish for something?', expr: 'thinking' }, { speaker: 'neilu', text: 'I wished for more of this. Exactly this.', expr: 'blush' }],
  [{ speaker: 'neilu', text: 'I wished you\'d stop calling me stewpid.', expr: 'pout' }, { speaker: 'cosmica', text: 'Wasted wish, Stewpid.', expr: 'smug' }],
  [{ speaker: 'cosmica', text: 'That one was for both of us.', expr: 'smile' }],
];
