import { riverBlockers, type RegionDef } from '../../world/Region';

const river: [number, number][] = [
  [1280, 330], [1350, 620], [1440, 900], [1490, 1150], [1560, 1420], [1640, 1700], [1700, 2010],
];

/**
 * WILLOWBROOK TRAIL — the first connected region east of the lily field.
 * A cool, bluer, birch-and-willow trail along a brook. A blank signpost
 * plants the first seed of the vanishing settlement. Fog to the east hides
 * the wildlife sanctuary until the story opens it.
 */
export const willowbrook: RegionDef = {
  id: 'willowbrook',
  name: 'Willowbrook Trail',
  width: 3000,
  height: 2000,
  horizon: 380,
  seed: 31,
  outdoor: true,
  ambience: 'brook',
  spawn: { x: 120, y: 1240 },
  ground: 'brook',
  palette: {
    base: ['#86a88a', '#668a6c'],
    strokes: ['#5f7d63', '#9cb59a', '#a9c0a4', '#46635f', '#c3d4bd', '#7f9e86'],
  },
  paths: [
    {
      width: 44,
      points: [
        [0, 1240], [380, 1220], [760, 1190], [1100, 1170], [1490, 1155], [1880, 1100],
        [2250, 1000], [2600, 940], [3000, 900],
      ],
    },
  ],
  rivers: [{ points: river, width: 130 }],
  bridges: [{ kind: 'rect', x: 1376, y: 1122, w: 232, h: 62, tag: 'wall' }],
  blockers: [
    { kind: 'rect', x: 0, y: 0, w: 3000, h: 430, tag: 'wall' },
    ...riverBlockers(river, 130),
    { kind: 'ellipse', x: 420, y: 900, rx: 10, ry: 6, tag: 'tree' },
    { kind: 'ellipse', x: 640, y: 1560, rx: 10, ry: 6, tag: 'tree' },
    { kind: 'ellipse', x: 1060, y: 760, rx: 10, ry: 6, tag: 'tree' },
    { kind: 'ellipse', x: 1900, y: 1500, rx: 14, ry: 8, tag: 'tree' },
    { kind: 'ellipse', x: 2200, y: 700, rx: 10, ry: 6, tag: 'tree' },
    { kind: 'ellipse', x: 2500, y: 1400, rx: 10, ry: 6, tag: 'tree' },
    { kind: 'ellipse', x: 900, y: 1180, rx: 10, ry: 6, tag: 'rock' }, // signpost
    { kind: 'ellipse', x: 640, y: 1470, rx: 46, ry: 10, tag: 'rock' }, // fallen log
  ],
  props: [
    { type: 'birch0', x: 420, y: 900 },
    { type: 'birch1', x: 640, y: 1560, scale: 1.1 },
    { type: 'birch0', x: 1060, y: 760, scale: 0.95 },
    { type: 'willow', x: 1900, y: 1500, scale: 1.1 },
    { type: 'birch1', x: 2200, y: 700 },
    { type: 'birch0', x: 2500, y: 1400, scale: 1.05 },
    { type: 'bridge', x: 1492, y: 1153 },
    { type: 'log', x: 640, y: 1480, scale: 1.1 },
    { type: 'signpost', x: 900, y: 1180, interact: 'brook_signpost' },
    { type: 'steppingStones', x: 1610, y: 1600, interact: 'brook_stepping_stones' },
    { type: 'fogbank', x: 2830, y: 900, interact: 'brook_fog' },
    { type: 'reeds', x: 1330, y: 760 },
    { type: 'reeds', x: 1420, y: 1330 },
    { type: 'reeds', x: 1680, y: 1300 },
    { type: 'reeds', x: 1540, y: 1880 },
    { type: 'reeds', x: 1260, y: 520 },
  ],
  scatter: [
    { type: 'grass', variants: 3, count: 650, seed: 41, scale: [0.8, 1.3], pathClearance: 4, sway: true },
    { type: 'lily', variants: 5, count: 220, seed: 42, scale: [0.75, 1.0], pathClearance: 20, sway: true },
  ],
  exits: [
    { to: 'firstMeadow', x: 0, y: 1080, w: 30, h: 320, arrive: { x: 3090, y: 1010 } },
    {
      to: 'sanctuary',
      x: 2970,
      y: 760,
      w: 30,
      h: 300,
      arrive: { x: 120, y: 1100 },
      requires: 'sanctuaryOpen',
      lockedConv: 'brook_fog',
    },
  ],
};
