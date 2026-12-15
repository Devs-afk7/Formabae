import { describe, it, expect } from 'vitest';
import { normaliseHour, phaseOf, lightingAt } from '../src/core/WorldClock';

describe('WorldClock', () => {
  it('normalises hours into [0,24)', () => {
    expect(normaliseHour(25)).toBe(1);
    expect(normaliseHour(-1)).toBe(23);
    expect(normaliseHour(24)).toBe(0);
  });

  it('names every phase of the day', () => {
    expect(phaseOf(5.5)).toBe('dawn');
    expect(phaseOf(9)).toBe('morning');
    expect(phaseOf(14)).toBe('afternoon');
    expect(phaseOf(17)).toBe('golden');
    expect(phaseOf(18.5)).toBe('sunset');
    expect(phaseOf(20)).toBe('evening');
    expect(phaseOf(23)).toBe('night');
    expect(phaseOf(2)).toBe('night');
  });

  it('lighting changes smoothly (no abrupt jumps)', () => {
    let prev = lightingAt(0);
    for (let h = 0.1; h < 24.05; h += 0.1) {
      const cur = lightingAt(h);
      expect(Math.abs(cur.darkness - prev.darkness)).toBeLessThan(0.08);
      prev = cur;
    }
  });

  it('night is darker than noon', () => {
    expect(lightingAt(1).darkness).toBeGreaterThan(lightingAt(12).darkness + 0.3);
  });
});
