import { plantForest, type RegionDef, type Shape } from '../../world/Region';
import { mulberry32 } from '../../core/rng';

const clearing: Shape = { kind: 'ellipse', x: 2350, y: 1650, rx: 330, ry: 230, tag: 'wall' };
const mossHollow: Shape = { kind: 'ellipse', x: 900, y: 760, rx: 240, ry: 150, tag: 'wall' };

const base = {
  id: 'wildwood',
  name: 'The Wildwood',
  width: 3400,
  height: 2400,
  horizon: 360,
  seed: 71,
  outdoor: true,
  ambience: 'forest',
  spawn: { x: 120, y: 1100 },
  ground: 'forest',
  backdrop: 'forest' as const,
  canopy: true,
  palette: {
    base: ['#5f7d5a', '#4a6a4c'] as [string, string],
    strokes: ['#3f5f46', '#6f8f55', '#2f4a34', '#7f9d63', '#9cb59a', '#56744f'],
  },
  paths: [
    { width: 44, points: [[0, 1100], [380, 1120], [760, 1050], [1150, 1120], [1550, 1260], [1950, 1220], [2350, 1080], [2750, 980], [3400, 940]] as [number, number][] },
    // a narrow deer track to the hidden clearing
    { width: 22, points: [[1950, 1220], [2050, 1380], [2200, 1500], [2350, 1650]] as [number, number][] },
    { width: 24, points: [[760, 1050], [820, 900], [900, 760]] as [number, number][] },
  ],
  blockers: [{ kind: 'rect', x: 0, y: 0, w: 3400, h: 410, tag: 'wall' } as Shape],
  exits: [
    { to: 'sanctuary', x: 0, y: 960, w: 30, h: 300, arrive: { x: 3260, y: 860 } },
    { to: 'mistfalls', x: 3370, y: 800, w: 30, h: 300, arrive: { x: 120, y: 1150 } },
  ],
};

const forest = plantForest(
  base,
  { types: ['pine0', 'pine1', 'pine2', 'pine0', 'tree0', 'birch1'], count: 150, seed: 72, clearings: [clearing, mossHollow], pathClearance: 70 },
  mulberry32(72),
);

/**
 * THE WILDWOOD — dense pines and old oaks with dappled light. A deer
 * track leads to a hidden clearing where mushrooms glow after dark. A
 * moss hollow is a perfect place to rest. A survey marker with a
 * half-mossed name is the first time the settlement is named.
 */
export const wildwood: RegionDef = {
  ...base,
  blockers: [
    ...base.blockers,
    ...forest.blockers,
    { kind: 'ellipse', x: 1350, y: 1180, rx: 10, ry: 6, tag: 'rock' }, // survey marker
  ],
  noRestZones: [{ kind: 'ellipse', x: 2350, y: 1650, rx: 90, ry: 60, tag: 'puzzle' }],
  props: [
    ...forest.props,
    { type: 'surveyMarker', x: 1350, y: 1185, interact: 'wood_survey_marker' },
    { type: 'mushrooms', x: 2350, y: 1650, interact: 'wood_fairy_ring' },
    { type: 'mossRock', x: 760, y: 720 }, { type: 'mossRock', x: 1060, y: 820, scale: 0.8 },
    { type: 'stump', x: 950, y: 700 }, { type: 'stump', x: 2550, y: 1700, scale: 0.8 },
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return { type: 'glowShroom', x: 2350 + Math.cos(a) * 70, y: 1650 + Math.sin(a) * 45 };
    }),
  ],
  scatter: [
    { type: 'grass', variants: 3, count: 500, seed: 73, scale: [0.7, 1.1], pathClearance: 4, sway: true },
    { type: 'bluebells', variants: 1, count: 160, seed: 74, scale: [0.8, 1.2], pathClearance: 10, sway: true },
    { type: 'fern', variants: 1, count: 220, seed: 75, scale: [0.8, 1.3], pathClearance: 8, sway: true },
    { type: 'mushrooms', variants: 1, count: 40, seed: 76, scale: [0.7, 1], pathClearance: 8 },
  ],
};
