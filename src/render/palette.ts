/** Art-bible palette. See ART_BIBLE.md. Strings for canvas, numbers for Phaser tints. */
export const C = {
  forest: '#2f4a34',
  forestDeep: '#1f3326',
  sage: '#9cb59a',
  sageLight: '#c3d4bd',
  moss: '#5f7d4f',
  meadow: '#7f9d63',
  meadowLight: '#a9bf7f',
  cream: '#f4efe1',
  creamWarm: '#efe3c8',
  paper: '#faf6ec',
  blueGreen: '#6f8f8c',
  blueGreenDeep: '#46635f',
  water: '#7ea3a1',
  gold: '#e8b860',
  goldSoft: '#f2d48f',
  bark: '#5b4636',
  barkDark: '#3c2e24',
  ink: '#2a2a26',
  blush: '#e9928a',
} as const;

export const hex = (s: string) => parseInt(s.slice(1), 16);

/** Texture resolution multiplier: textures are painted at 2x and displayed at 0.5 for crisp zoom. */
export const TEX = 2;
