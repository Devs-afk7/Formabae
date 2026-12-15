import type { RegionDef } from '../../world/Region';

/**
 * THE FIRST LILY FIELD — where the dream begins.
 * An enormous white-lily meadow rising to blue-green mountains,
 * a small pond, a few painterly trees, and one stone with a symbol
 * nobody can explain yet.
 */
export const firstMeadow: RegionDef = {
  id: 'firstMeadow',
  name: 'The First Lily Field',
  width: 3200,
  height: 2200,
  horizon: 470,
  seed: 11,
  outdoor: true,
  ambience: 'meadow',
  spawn: { x: 1050, y: 1480 },
  ground: 'meadow',
  paths: [
    {
      width: 46,
      points: [
        [40, 1900], [420, 1780], [760, 1600], [1050, 1500], [1400, 1460], [1760, 1380],
        [2050, 1220], [2400, 1100], [2780, 1060], [3180, 1000],
      ],
    },
  ],
  water: [{ x: 2330, y: 1560, rx: 250, ry: 140 }],
  blockers: [
    { kind: 'rect', x: 0, y: 0, w: 3200, h: 520, tag: 'wall' }, // distant landscape
    { kind: 'ellipse', x: 2330, y: 1560, rx: 250, ry: 140, tag: 'water' },
    { kind: 'ellipse', x: 600, y: 900, rx: 16, ry: 9, tag: 'tree' },
    { kind: 'ellipse', x: 1580, y: 760, rx: 16, ry: 9, tag: 'tree' },
    { kind: 'ellipse', x: 2700, y: 1720, rx: 16, ry: 9, tag: 'tree' },
    { kind: 'ellipse', x: 2860, y: 760, rx: 16, ry: 9, tag: 'tree' },
    { kind: 'ellipse', x: 360, y: 1300, rx: 16, ry: 9, tag: 'tree' },
    { kind: 'ellipse', x: 1700, y: 1660, rx: 18, ry: 8, tag: 'rock' }, // symbol stone base
  ],
  props: [
    { type: 'tree0', x: 600, y: 900 },
    { type: 'tree1', x: 1580, y: 760, scale: 1.1 },
    { type: 'tree2', x: 2700, y: 1720, scale: 1.15 },
    { type: 'tree0', x: 2860, y: 760, scale: 0.9 },
    { type: 'tree1', x: 360, y: 1300, scale: 1.05, interact: 'meadow_tree_carving' },
    { type: 'photo', x: 1930, y: 1290, interact: 'meadow_photo' },
    { type: 'rock0', x: 2100, y: 1480 },
    { type: 'rock1', x: 1180, y: 1020 },
    { type: 'rock0', x: 2580, y: 1390, scale: 0.8 },
    { type: 'rock1', x: 2930, y: 590, scale: 1.8 },
    { type: 'rock0', x: 2860, y: 575, scale: 1.4 },
    { type: 'symbolStone', x: 1700, y: 1662, interact: 'meadow_symbol_stone' },
    { type: 'lilypad', x: 2250, y: 1520 },
    { type: 'lilypad', x: 2400, y: 1600, scale: 0.8 },
    { type: 'lilypad', x: 2330, y: 1480, scale: 0.9 },
  ],
  scatter: [
    { type: 'lily', variants: 5, count: 1100, seed: 21, scale: [0.85, 1.25], pathClearance: 14, sway: true },
    { type: 'grass', variants: 3, count: 500, seed: 22, scale: [0.8, 1.3], pathClearance: 4, sway: true },
  ],
  exits: [
    {
      to: 'willowbrook',
      x: 3170,
      y: 860,
      w: 30,
      h: 300,
      arrive: { x: 110, y: 1240 },
      requires: 'openingDone',
      lockedLine: 'Not yet. Something here still feels unfinished.',
    },
  ],
};
