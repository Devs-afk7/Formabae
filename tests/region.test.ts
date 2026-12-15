import { describe, it, expect } from 'vitest';
import { isWalkable, nearestWalkable, type RegionDef } from '../src/world/Region';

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
