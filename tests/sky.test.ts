import { describe, it, expect } from 'vitest';
import { shadowAt, sleepPlan, WAKE_HOUR } from '../src/core/Sky';
import { CONSTELLATIONS } from '../src/data/constellations';
import { pickBark } from '../src/data/barks';
import { createInitialState } from '../src/core/GameState';

describe('shadows follow the sun', () => {
  it('morning shadows point west, evening shadows east, noon short', () => {
    expect(shadowAt(8).dx).toBeLessThan(0);
    expect(shadowAt(17).dx).toBeGreaterThan(0);
    expect(Math.abs(shadowAt(12.5).dx)).toBeLessThan(Math.abs(shadowAt(8).dx));
  });
  it('night shadows are faint (moonlight)', () => {
    expect(shadowAt(1).alpha).toBeLessThan(shadowAt(12).alpha);
  });
  it('changes smoothly', () => {
    for (let h = 0; h < 24; h += 0.1) {
      expect(Math.abs(shadowAt(h + 0.1).dx - shadowAt(h).dx)).toBeLessThan(3);
    }
  });
});

describe('sleeping until morning', () => {
  it('from late evening wakes the next morning', () => {
    const p = sleepPlan(22);
    expect(p.wakeHour).toBe(WAKE_HOUR);
    expect(p.hoursAsleep).toBeCloseTo(24 - 22 + WAKE_HOUR, 5);
    expect(p.nextDay).toBe(true);
  });
  it('from the small hours wakes the same calendar day', () => {
    const p = sleepPlan(2);
    expect(p.hoursAsleep).toBeCloseTo(WAKE_HOUR - 2, 5);
    expect(p.nextDay).toBe(false);
  });
  it('an afternoon nap still means a full night (sleep through to morning)', () => {
    const p = sleepPlan(15);
    expect(p.nextDay).toBe(true);
    expect(p.hoursAsleep).toBeGreaterThan(12);
  });
});

describe('constellations', () => {
  it('each has stars, valid lines, a name and a story', () => {
    expect(CONSTELLATIONS.length).toBeGreaterThanOrEqual(6);
    for (const c of CONSTELLATIONS) {
      expect(c.stars.length, c.id).toBeGreaterThanOrEqual(2);
      for (const [a, b] of c.lines) {
        expect(c.stars[a], `${c.id} line ${a}`).toBeDefined();
        expect(c.stars[b], `${c.id} line ${b}`).toBeDefined();
      }
      expect(c.lines.length, c.id).toBeGreaterThanOrEqual(1);
      expect(c.story.length, c.id).toBeGreaterThan(0);
      for (const [x, y] of c.stars) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(1);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(1);
      }
    }
  });
  it('never names the hidden ending', () => {
    const text = JSON.stringify(CONSTELLATIONS).toLowerCase();
    expect(text).not.toContain('dream');
    expect(text).not.toContain('between two stars');
  });
});

describe('time-of-day barks', () => {
  it('picks a line for a phase change, preferring matching place/companion', () => {
    const st = createInitialState();
    st.world.regionId = 'mistfalls';
    const b = pickBark('golden', st);
    expect(b).not.toBeNull();
    expect(b!.text.length).toBeGreaterThan(0);
  });
  it('does not repeat the same bark twice in a row', () => {
    const st = createInitialState();
    const a = pickBark('night', st)!;
    st.story.flags[`bark:${a.id}`] = true;
    const b = pickBark('night', st);
    expect(b?.id).not.toBe(a.id);
  });
});
