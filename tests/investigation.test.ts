import { describe, it, expect } from 'vitest';
import { availableActions, performAction, tryCombine, hasEvidence, type InspectDef, type Combo } from '../src/core/Investigation';
import { createInitialState } from '../src/core/GameState';

const desk: InspectDef = {
  id: 'desk',
  title: 'A desk',
  text: 'An old desk.',
  variants: [{ when: { evidence: 'key' }, text: 'An old desk. The drawer has a small keyhole.' }],
  actions: [
    { id: 'look', label: 'Look closer', once: true, result: { evidence: ['dust'], lines: [{ speaker: 'cosmica', text: 'Dust.' }] } },
    { id: 'open', label: 'Open the drawer', requires: { hasItem: 'brassKey' }, once: true, result: { evidence: ['letter'], set: { drawerOpen: true } } },
    { id: 'smash', label: 'Neilu: smash it', hiddenUnless: { flag: 'neiluIdea' }, result: { set: { smashed: true } } },
  ],
};

describe('inspection', () => {
  it('lists only available actions; hidden ones stay hidden', () => {
    const st = createInitialState();
    const ids = availableActions(desk, st).map((a) => a.id);
    expect(ids).toEqual(['look', 'open']);
    expect(availableActions(desk, st).find((a) => a.id === 'open')!.locked).toBe(true);
    st.story.flags.neiluIdea = true;
    expect(availableActions(desk, st).map((a) => a.id)).toContain('smash');
  });

  it('performing grants evidence and flags, once-actions disappear', () => {
    const st = createInitialState();
    const r = performAction(desk, 'look', st);
    expect(r?.newEvidence).toEqual(['dust']);
    expect(hasEvidence(st, 'dust')).toBe(true);
    expect(availableActions(desk, st).map((a) => a.id)).not.toContain('look');
  });

  it('locked actions cannot be performed until requirements are met', () => {
    const st = createInitialState();
    expect(performAction(desk, 'open', st)).toBeNull();
    st.inventory.brassKey = 1;
    expect(performAction(desk, 'open', st)?.newEvidence).toEqual(['letter']);
    expect(st.story.flags.drawerOpen).toBe(true);
  });

  it('records every action taken', () => {
    const st = createInitialState();
    performAction(desk, 'look', st);
    expect(st.investigation.choices['desk']).toBe('look');
  });
});

describe('evidence combinations', () => {
  const combos: Combo[] = [{ a: 'ink', b: 'sign', result: 'sameInk', lines: [{ speaker: 'cosmica', text: 'Same ink!' }] }];
  it('combining a valid pair (either order) creates an insight once', () => {
    const st = createInitialState();
    st.investigation.evidence.push('ink', 'sign');
    expect(tryCombine(combos, 'sign', 'ink', st)?.result).toBe('sameInk');
    expect(hasEvidence(st, 'sameInk')).toBe(true);
    expect(st.investigation.boardLinks).toContainEqual(['ink', 'sign']);
    expect(tryCombine(combos, 'ink', 'sign', st)).toBeNull();
  });
  it('an invalid pair returns null and changes nothing', () => {
    const st = createInitialState();
    st.investigation.evidence.push('ink', 'dust');
    expect(tryCombine(combos, 'ink', 'dust', st)).toBeNull();
    expect(st.investigation.evidence).toEqual(['ink', 'dust']);
  });
  it('cannot combine evidence you do not have', () => {
    const st = createInitialState();
    st.investigation.evidence.push('ink');
    expect(tryCombine(combos, 'ink', 'sign', st)).toBeNull();
  });
});
