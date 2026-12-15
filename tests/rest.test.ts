import { describe, it, expect } from 'vitest';
import { restSpotProblem, findRestSpot } from '../src/world/Rest';
import type { RegionDef } from '../src/world/Region';
import { evalCondition } from '../src/core/Dialogue';
import { createInitialState } from '../src/core/GameState';

const region: RegionDef = {
  id: 'r', name: 'R', width: 2000, height: 1400, spawn: { x: 100, y: 700 }, ground: 'meadow', outdoor: true,
  blockers: [
    { kind: 'ellipse', x: 1000, y: 700, rx: 150, ry: 90, tag: 'water' },
    { kind: 'rect', x: 1500, y: 200, w: 200, h: 200, tag: 'building' },
  ],
  noRestZones: [{ kind: 'rect', x: 300, y: 300, w: 200, h: 200, tag: 'puzzle' }],
  props: [],
  exits: [{ to: 'x', x: 1970, y: 600, w: 30, h: 200, arrive: { x: 0, y: 0 } }],
};

describe('rest spot validity (chairs & camp)', () => {
  it('open meadow is fine', () => {
    expect(restSpotProblem(region, 600, 1000, 'chairs')).toBeNull();
  });
  it('refuses water, walls and their edges', () => {
    expect(restSpotProblem(region, 1000, 700, 'chairs')).toBe('water');
    expect(restSpotProblem(region, 1000, 800, 'chairs')).toBe('water'); // right at the shore
    expect(restSpotProblem(region, 1600, 300, 'chairs')).toBe('blocked');
  });
  it('refuses puzzle areas', () => {
    expect(restSpotProblem(region, 400, 400, 'chairs')).toBe('puzzle');
  });
  it('refuses spots blocking an exit', () => {
    expect(restSpotProblem(region, 1950, 700, 'chairs')).toBe('exit');
  });
  it('refuses indoor regions', () => {
    expect(restSpotProblem({ ...region, outdoor: false }, 600, 1000, 'chairs')).toBe('indoors');
  });
  it('camp needs more room than chairs', () => {
    // close to the building: chairs fit, camp does not
    expect(restSpotProblem(region, 1440, 440, 'chairs')).toBeNull();
    expect(restSpotProblem(region, 1440, 440, 'camp')).not.toBeNull();
  });
  it('findRestSpot finds a valid spot near the requested point', () => {
    const p = findRestSpot(region, 1000, 700, 'camp');
    expect(p).not.toBeNull();
    expect(restSpotProblem(region, p!.x, p!.y, 'camp')).toBeNull();
  });
});

describe('place and time conditions', () => {
  it('region and day phase conditions', () => {
    const st = createInitialState();
    st.world.regionId = 'wildwood';
    st.world.hour = 22;
    expect(evalCondition({ region: 'wildwood' }, st)).toBe(true);
    expect(evalCondition({ region: 'firstMeadow' }, st)).toBe(false);
    expect(evalCondition({ phase: ['night', 'evening'] }, st)).toBe(true);
    expect(evalCondition({ phase: ['morning'] }, st)).toBe(false);
  });
});
