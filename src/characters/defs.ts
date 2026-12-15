/** Visual identity of the two leads. Keep in sync with ART_BIBLE.md. */

export type Expression =
  | 'neutral'
  | 'smile'
  | 'happy'
  | 'blush'
  | 'shy'
  | 'surprised'
  | 'teary'
  | 'sleepy'
  | 'pout'
  | 'smug'
  | 'thinking';

export const EXPRESSIONS: Expression[] = [
  'neutral', 'smile', 'happy', 'blush', 'shy', 'surprised', 'teary', 'sleepy', 'pout', 'smug', 'thinking',
];

export interface CharacterDef {
  id: 'cosmica' | 'neilu';
  name: string;
  /** overall scale relative to the base rig */
  scale: number;
  shoulder: number; // half shoulder width (1x px)
  skin: string;
  skinShade: string;
  hair: string;
  hairShine: string;
  hairStyle: 'long' | 'curly';
  top: string;
  topShade: string;
  topAccent: string;
  bottom: string; // trousers or skirt
  bottomShade: string;
  bottomStyle: 'skirt' | 'trousers';
  shoe: string;
  lip: string;
  eye: string;
}

export const COSMICA: CharacterDef = {
  id: 'cosmica',
  name: 'Cosmica',
  scale: 1,
  shoulder: 13,
  skin: '#ecccab',
  skinShade: '#d5ad8a',
  hair: '#16120f',
  hairShine: '#3b322c',
  hairStyle: 'long',
  top: '#a9c0a4', // sage cardigan
  topShade: '#8ca687',
  topAccent: '#f4efe1', // cream dress collar
  bottom: '#f3ead6', // cream sundress skirt
  bottomShade: '#e0d3b7',
  bottomStyle: 'skirt',
  shoe: '#c9a57a',
  lip: '#c96f6a',
  eye: '#1d1714',
};

export const NEILU: CharacterDef = {
  id: 'neilu',
  name: 'Neilu',
  scale: 1.06,
  shoulder: 15,
  skin: '#8f5b3c',
  skinShade: '#744629',
  hair: '#120e0c',
  hairShine: '#352a24',
  hairStyle: 'curly',
  top: '#3f6247', // forest-green shirt
  topShade: '#2f4a34',
  topAccent: '#e8dcc2',
  bottom: '#cdbb98', // beige trousers
  bottomShade: '#b3a07c',
  bottomStyle: 'trousers',
  shoe: '#5b4636',
  lip: '#6e3a2a',
  eye: '#140e0b',
};

/** Rig proportions in 1x units, origin at the feet. */
export const RIG = {
  legLen: 34,
  hipY: -34,
  torsoH: 34,
  shoulderY: -66,
  armLen: 31,
  neckY: -70,
  headR: 17,
  headY: -86,
};
