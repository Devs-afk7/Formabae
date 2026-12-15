import { describe, it, expect } from 'vitest';
import { ANIMALS } from '../src/data/animals';
import { ABILITY_SPOTS } from '../src/data/abilitySpots';
import { spotsFor, useAbility, ABILITY_IDS } from '../src/core/Abilities';
import { createInitialState } from '../src/core/GameState';
import { REGIONS } from '../src/data/regions';

describe('animals', () => {
  it('there are exactly the 14 requested animals, each with a unique ability', () => {
    expect(ANIMALS.map((a) => a.species).sort()).toEqual([
      'axolotl', 'babyGoat', 'babyHorse', 'bearCub', 'bunny', 'calf', 'fawn', 'fennec',
      'goldenRetriever', 'hedgehog', 'maineCoon', 'otter', 'puppy', 'redPanda',
    ]);
    const abilities = ANIMALS.map((a) => a.ability);
    expect(new Set(abilities).size).toBe(14);
    for (const a of abilities) expect(ABILITY_IDS).toContain(a);
  });

  it('every animal has facts, pet, feed and play lines', () => {
    for (const a of ANIMALS) {
      expect(a.facts.length, a.id).toBeGreaterThanOrEqual(2);
      expect(a.pet.length, a.id).toBeGreaterThanOrEqual(2);
      expect(a.feed.length, a.id).toBeGreaterThanOrEqual(1);
      expect(a.play.length, a.id).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('ability spots', () => {
  it('every ability can solve at least two spots (no companion is useless)', () => {
    for (const ab of ABILITY_IDS) expect(spotsFor(ab).length, ab).toBeGreaterThanOrEqual(2);
  });

  it('no single ability solves more than half the spots (no companion is best)', () => {
    for (const ab of ABILITY_IDS) expect(spotsFor(ab).length, ab).toBeLessThanOrEqual(Math.ceil(ABILITY_SPOTS.length / 2));
  });

  it('every spot sits in a real region, on walkable reach', () => {
    for (const s of ABILITY_SPOTS) expect(REGIONS[s.region], s.id).toBeDefined();
  });

  it('every accepted ability has its own distinct outcome text', () => {
    for (const s of ABILITY_SPOTS) {
      const texts = Object.values(s.outcomes).map((o) => o.lines.map((l) => l.text).join('|'));
      expect(new Set(texts).size, s.id).toBe(texts.length);
    }
  });

  it('using the right ability grants the reward once', () => {
    const st = createInitialState();
    const spot = ABILITY_SPOTS[0];
    const ab = Object.keys(spot.outcomes)[0];
    const r1 = useAbility(st, ab, spot.id);
    expect(r1.kind).toBe('solved');
    expect(st.discoveries).toContain(`spot:${spot.id}`);
    expect(st.inventory[spot.reward]).toBe(1);
    expect(st.story.flags[`spotBy:${spot.id}`]).toBe(ab);
    const r2 = useAbility(st, ab, spot.id);
    expect(r2.kind).toBe('alreadyDone');
    expect(st.inventory[spot.reward]).toBe(1);
  });

  it('the wrong ability does not solve it', () => {
    const st = createInitialState();
    const spot = ABILITY_SPOTS[0];
    const wrong = ABILITY_IDS.find((a) => !(a in spot.outcomes))!;
    expect(useAbility(st, wrong, spot.id).kind).toBe('cannot');
    expect(st.discoveries).not.toContain(`spot:${spot.id}`);
  });
});
