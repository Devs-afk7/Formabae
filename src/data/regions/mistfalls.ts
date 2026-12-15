import { riverBlockers, type RegionDef, type Shape } from '../../world/Region';

const river: [number, number][] = [[1600, 640], [1620, 900], [1680, 1200], [1660, 1500], [1720, 1800], [1760, 2210]];

/**
 * MISTFALLS — a valley under a cliff where a waterfall pours into a
 * pool and runs south as a river. A rocky viewpoint in the east looks
 * out over the mountains. Beyond the trees to the east: old rails.
 */
export const mistfalls: RegionDef = {
  id: 'mistfalls',
  name: 'Mistfalls',
  width: 3200,
  height: 2200,
  horizon: 420,
  seed: 81,
  outdoor: true,
  ambience: 'brook',
  spawn: { x: 120, y: 1150 },
  ground: 'meadow',
  backdrop: 'cliffs',
  fallsX: 1600,
  palette: {
    base: ['#7fa08a', '#62846c'],
    strokes: ['#5f7d63', '#9cb59a', '#a9c0a4', '#46635f', '#c3d4bd', '#7f9e86'],
  },
  paths: [
    { width: 46, points: [[0, 1150], [420, 1140], [900, 1080], [1300, 1020], [1660, 1000], [2050, 960], [2450, 900], [2800, 860], [3200, 860]] },
    { width: 26, points: [[2450, 900], [2650, 760], [2860, 640]] },
  ],
  water: [{ x: 1600, y: 600, rx: 240, ry: 120 }],
  rivers: [{ points: river, width: 120 }],
  bridges: [{ kind: 'rect', x: 1520, y: 968, w: 236, h: 62, tag: 'wall' }],
  blockers: [
    { kind: 'rect', x: 0, y: 0, w: 3200, h: 470, tag: 'wall' },
    { kind: 'ellipse', x: 1600, y: 600, rx: 240, ry: 120, tag: 'water' },
    ...riverBlockers(river, 120),
    { kind: 'ellipse', x: 2960, y: 560, rx: 120, ry: 40, tag: 'rock' }, // viewpoint edge
    { kind: 'ellipse', x: 500, y: 800, rx: 14, ry: 8, tag: 'tree' },
    { kind: 'ellipse', x: 2300, y: 1500, rx: 14, ry: 8, tag: 'tree' },
    { kind: 'ellipse', x: 900, y: 1600, rx: 14, ry: 8, tag: 'tree' },
    { kind: 'ellipse', x: 2700, y: 1300, rx: 14, ry: 8, tag: 'tree' },
  ] as Shape[],
  props: [
    { type: 'bridge', x: 1638, y: 999 },
    { type: 'pine0', x: 500, y: 800, scale: 1.1 },
    { type: 'tree1', x: 2300, y: 1500, scale: 1.2 },
    { type: 'pine2', x: 900, y: 1600 },
    { type: 'birch0', x: 2700, y: 1300 },
    { type: 'mossRock', x: 2900, y: 590, scale: 1.6 },
    { type: 'mossRock', x: 3040, y: 600, scale: 1.3 },
    { type: 'mossRock', x: 1350, y: 640, scale: 1.2 },
    { type: 'mossRock', x: 1850, y: 650 },
    { type: 'reeds', x: 1380, y: 700 }, { type: 'reeds', x: 1820, y: 700 }, { type: 'reeds', x: 1560, y: 1300 },
    { type: 'fallsPool', x: 1600, y: 600 },
    { type: 'viewpointMark', x: 2860, y: 660, interact: 'falls_viewpoint' },
  ],
  scatter: [
    { type: 'grass', variants: 3, count: 600, seed: 83, scale: [0.8, 1.3], pathClearance: 4, sway: true },
    { type: 'lily', variants: 5, count: 140, seed: 84, scale: [0.7, 0.95], pathClearance: 20, sway: true },
    { type: 'bluebells', variants: 1, count: 80, seed: 85, scale: [0.8, 1.1], pathClearance: 10, sway: true },
  ],
  exits: [
    { to: 'wildwood', x: 0, y: 1000, w: 30, h: 300, arrive: { x: 3260, y: 940 } },
    { to: 'station', x: 3170, y: 720, w: 30, h: 300, arrive: { x: 120, y: 1100 }, requires: 'caseOpen', lockedConv: 'falls_rails' },
  ],
};
