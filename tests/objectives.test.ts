import { describe, it, expect } from 'vitest';
import { refreshObjective } from '../src/story/objectives';
import { createInitialState } from '../src/core/GameState';

describe('objectives', () => {
  it('none before the opening finishes', () => {
    const st = createInitialState();
    refreshObjective(st);
    expect(st.story.objective).toBeNull();
  });
  it('advances as flags are set, latest beat wins', () => {
    const st = createInitialState();
    st.story.flags.openingDone = true;
    refreshObjective(st);
    expect(st.story.objective).toMatch(/towards the glint/);
    st.story.flags.reachedBrook = true;
    expect(refreshObjective(st)).toBe(true);
    expect(st.story.objective).toMatch(/glinting near the brook/);
    st.story.flags.foundCompass = true;
    st.story.flags.sawBlankSign = true;
    refreshObjective(st);
    expect(st.story.objective).toMatch(/fog/);
    expect(refreshObjective(st)).toBe(false);
  });
});
