import type { RegionDef } from '../../world/Region';

/**
 * THE MEADOW SANCTUARY — a gentle valley of paddocks, a pond, burrows,
 * a sand patch and a keeper's hut whose keeper is nowhere to be found.
 * Fourteen animals live here; one will choose to travel with them.
 */
export const sanctuary: RegionDef = {
  id: 'sanctuary',
  name: 'The Meadow Sanctuary',
  width: 3400,
  height: 2400,
  horizon: 420,
  seed: 51,
  outdoor: true,
  ambience: 'meadow',
  spawn: { x: 130, y: 1150 },
  ground: 'meadow',
  palette: {
    base: ['#97b27a', '#7a9a60'],
    strokes: ['#6f8f55', '#a9bf7f', '#c3d4a0', '#5f7d4f', '#d8dfa8', '#8fae6c'],
  },
  paths: [
    { width: 50, points: [[0, 1150], [400, 1130], [800, 1100], [1200, 1060], [1600, 1060], [2000, 1020], [2400, 960], [2560, 900], [2900, 860], [3400, 850]] },
    { width: 34, points: [[1600, 1060], [1650, 1300], [1720, 1560]] },
    { width: 30, points: [[800, 1100], [700, 900], [480, 800]] },
  ],
  water: [{ x: 1780, y: 1720, rx: 230, ry: 120 }],
  blockers: [
    { kind: 'rect', x: 0, y: 0, w: 3400, h: 470, tag: 'wall' },
    { kind: 'ellipse', x: 1780, y: 1720, rx: 230, ry: 120, tag: 'water' },
    { kind: 'rect', x: 2478, y: 770, w: 164, h: 82, tag: 'building' }, // hut
    { kind: 'ellipse', x: 900, y: 1500, rx: 18, ry: 9, tag: 'tree' }, // tall oak
    { kind: 'ellipse', x: 1250, y: 700, rx: 16, ry: 9, tag: 'tree' },
    { kind: 'ellipse', x: 3150, y: 1500, rx: 16, ry: 9, tag: 'tree' },
    { kind: 'ellipse', x: 2750, y: 1420, rx: 46, ry: 18, tag: 'rock' }, // goat rocks
    { kind: 'ellipse', x: 600, y: 1170, rx: 50, ry: 12, tag: 'rock' }, // log pile
  ],
  props: [
    { type: 'sanctuaryArch', x: 260, y: 1190 },
    { type: 'tree0', x: 900, y: 1500, scale: 1.45 },
    { type: 'birch0', x: 1250, y: 700 },
    { type: 'tree2', x: 3150, y: 1500, scale: 1.1 },
    { type: 'hut', x: 2560, y: 860, interact: 'keeper_ledger' },
    { type: 'hayBale', x: 2860, y: 960 },
    { type: 'hayBale', x: 2950, y: 1010, scale: 0.9 },
    { type: 'hayBale', x: 2820, y: 1050, scale: 1.1 },
    { type: 'burrow', x: 2560, y: 1250 },
    { type: 'burrow', x: 2680, y: 1290, scale: 0.8 },
    { type: 'sandPatch', x: 2950, y: 1700 },
    { type: 'rock0', x: 2720, y: 1420, scale: 1.6 },
    { type: 'rock1', x: 2790, y: 1430, scale: 1.3 },
    { type: 'log', x: 600, y: 1175 },
    { type: 'fern', x: 380, y: 740 }, { type: 'fern', x: 430, y: 790 }, { type: 'fern', x: 340, y: 810 },
    { type: 'fern', x: 480, y: 720 }, { type: 'fern', x: 300, y: 760 }, { type: 'fern', x: 450, y: 860 },
    { type: 'fence', x: 2200, y: 1300 }, { type: 'fence', x: 2320, y: 1300 }, { type: 'fence', x: 2440, y: 1300 },
    { type: 'fence', x: 2100, y: 820 }, { type: 'fence', x: 2220, y: 820 },
    { type: 'fence', x: 1000, y: 1300 }, { type: 'fence', x: 1120, y: 1300 },
    { type: 'reeds', x: 1560, y: 1660 }, { type: 'reeds', x: 2000, y: 1700 }, { type: 'reeds', x: 1700, y: 1850 },
    { type: 'lilypad', x: 1720, y: 1700 }, { type: 'lilypad', x: 1860, y: 1750, scale: 0.8 },
  ],
  scatter: [
    { type: 'grass', variants: 3, count: 700, seed: 61, scale: [0.8, 1.3], pathClearance: 4, sway: true },
    { type: 'lily', variants: 5, count: 260, seed: 62, scale: [0.75, 1.05], pathClearance: 24, sway: true },
  ],
  exits: [
    { to: 'willowbrook', x: 0, y: 1000, w: 30, h: 320, arrive: { x: 2880, y: 900 } },
    {
      to: 'wildwood',
      x: 3370,
      y: 720,
      w: 30,
      h: 280,
      arrive: { x: 120, y: 1100 },
      requires: 'companionLocked',
      lockedConv: 'sanctuary_east_gate',
    },
  ],
};
