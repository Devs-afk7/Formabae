import { describe, it, expect } from 'vitest';
import { isWalkable, nearestWalkable, scatterPoints, distToPaths, riverBlockers, type RegionDef } from '../src/world/Region';
import { mulberry32 } from '../src/core/rng';

const region: RegionDef = {
  id: 't',
  name: 'Test',
  width: 1000,
  height: 800,
  spawn: { x: 100, y: 100 },
  ground: 'meadow',
  blockers: [
    { kind: 'ellipse', x: 500, y: 400, rx: 120, ry: 80, tag: 'water' },
    { kind: 'rect', x: 800, y: 0, w: 200, h: 200, tag: 'wall' },
  ],
  props: [],
  exits: [],
};

describe('Region walkability', () => {
  it('blocks water and walls', () => {
    expect(isWalkable(region, 500, 400)).toBe(false);
    expect(isWalkable(region, 900, 100)).toBe(false);
  });
  it('allows open meadow', () => {
    expect(isWalkable(region, 100, 600)).toBe(true);
  });
  it('blocks outside bounds (with margin)', () => {
    expect(isWalkable(region, -5, 100)).toBe(false);
    expect(isWalkable(region, 100, 805)).toBe(false);
  });
  it('nearestWalkable moves a point out of the pond', () => {
    const p = nearestWalkable(region, 500, 400);
    expect(isWalkable(region, p.x, p.y)).toBe(true);
    expect(Math.hypot(p.x - 500, p.y - 400)).toBeLessThan(200);
  });
  it('nearestWalkable keeps a walkable point unchanged', () => {
    expect(nearestWalkable(region, 100, 600)).toEqual({ x: 100, y: 600 });
  });
});

describe('bridges and rivers', () => {
  const river = riverBlockers([[500, 0], [500, 800]], 100);
  const r2: RegionDef = { ...region, blockers: river, bridges: [{ kind: 'rect', x: 430, y: 380, w: 140, h: 40, tag: 'wall' }] };
  it('river blocks crossing except on the bridge', () => {
    expect(isWalkable(r2, 500, 200)).toBe(false);
    expect(isWalkable(r2, 500, 400)).toBe(true);
    expect(isWalkable(r2, 300, 200)).toBe(true);
  });
});

describe('scatterPoints', () => {
  const withPath: RegionDef = { ...region, paths: [{ points: [[0, 700], [1000, 700]], width: 40 }] };
  const rule = { type: 'lily', variants: 3, count: 300, seed: 1, pathClearance: 10 };
  it('never places props in water, walls or on the path', () => {
    const pts = scatterPoints(withPath, rule, mulberry32(7));
    expect(pts.length).toBeGreaterThan(200);
    for (const p of pts) {
      expect(isWalkable(withPath, p.x, p.y)).toBe(true);
      expect(distToPaths(withPath, p.x, p.y)).toBeGreaterThanOrEqual(10);
    }
  });
  it('is deterministic for a seed', () => {
    expect(scatterPoints(withPath, rule, mulberry32(3))).toEqual(scatterPoints(withPath, rule, mulberry32(3)));
  });
});
