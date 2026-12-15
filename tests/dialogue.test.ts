import { describe, it, expect } from 'vitest';
import { DialogueRunner, evalCondition, type Conversation } from '../src/core/Dialogue';
import { createInitialState } from '../src/core/GameState';

const conv: Conversation = {
  id: 'test',
  start: 'a',
  nodes: {
    a: { speaker: 'cosmica', text: 'K herya?', next: 'b' },
    b: { speaker: 'neilu', text: 'Kei haina.', expr: 'shy', set: { saidKeiHaina: true }, next: 'c' },
    c: {
      speaker: 'cosmica',
      text: '',
      choices: [
        { text: 'Tease him', next: 'tease', set: { mood: 'tease' } },
        { text: 'Be gentle', next: 'gentle', set: { mood: 'gentle' } },
        { text: 'Secret option', next: 'gentle', requires: { flag: 'never' } },
      ],
    },
    tease: { speaker: 'cosmica', text: 'Stewpid.', next: 'end' },
    gentle: { speaker: 'cosmica', text: 'Hi, Neilu.', next: 'end' },
    end: {
      speaker: 'neilu',
      text: 'default',
      variants: [{ when: { flag: 'mood', equals: 'tease' }, text: 'Hey!' }],
    },
  },
};

describe('DialogueRunner', () => {
  it('walks linear nodes and applies flags', () => {
    const st = createInitialState();
    const r = new DialogueRunner(conv, st);
    expect(r.current?.text).toBe('K herya?');
    r.advance();
    expect(r.current?.text).toBe('Kei haina.');
    expect(st.story.flags.saidKeiHaina).toBe(true);
  });

  it('offers only choices whose requirements are met', () => {
    const st = createInitialState();
    const r = new DialogueRunner(conv, st);
    r.advance();
    r.advance();
    expect(r.availableChoices().map((c) => c.text)).toEqual(['Tease him', 'Be gentle']);
  });

  it('records the chosen option and branches', () => {
    const st = createInitialState();
    const r = new DialogueRunner(conv, st);
    r.advance();
    r.advance();
    r.choose(0);
    expect(r.current?.text).toBe('Stewpid.');
    expect(st.story.flags.mood).toBe('tease');
    expect(st.story.flags['choice:test:c']).toBe('Tease him');
  });

  it('picks the matching text variant and ends', () => {
    const st = createInitialState();
    const r = new DialogueRunner(conv, st);
    r.advance(); r.advance(); r.choose(0); r.advance();
    expect(r.resolvedText()).toBe('Hey!');
    r.advance();
    expect(r.done).toBe(true);
  });

  it('falls back to default text when no variant matches', () => {
    const st = createInitialState();
    const r = new DialogueRunner(conv, st);
    r.advance(); r.advance(); r.choose(1); r.advance();
    expect(r.resolvedText()).toBe('default');
  });

  it('if/else routes to different branches', () => {
    const c: Conversation = {
      id: 'ie', start: 'a',
      nodes: {
        a: { speaker: 'narration', text: 'yes-branch', if: { flag: 'k' }, else: 'b', next: 'end' },
        b: { speaker: 'narration', text: 'no-branch', next: 'end' },
        end: { speaker: 'narration', text: 'end' },
      },
    };
    const st = createInitialState();
    expect(new DialogueRunner(c, st).current?.text).toBe('no-branch');
    st.story.flags.k = true;
    expect(new DialogueRunner(c, st).current?.text).toBe('yes-branch');
  });

  it('a broken next id ends the conversation instead of crashing', () => {
    const st = createInitialState();
    const r = new DialogueRunner({ id: 'x', start: 'a', nodes: { a: { speaker: 'neilu', text: 'hi', next: 'missing' } } }, st);
    r.advance();
    expect(r.done).toBe(true);
  });
});

describe('conditions', () => {
  it('supports flag, equals, not, all, any, companion and discovery', () => {
    const st = createInitialState();
    st.story.flags.a = true;
    st.story.flags.n = 3;
    st.companion.id = 'mainecoon';
    st.discoveries.push('photo1');
    expect(evalCondition({ flag: 'a' }, st)).toBe(true);
    expect(evalCondition({ flag: 'n', equals: 3 }, st)).toBe(true);
    expect(evalCondition({ not: { flag: 'a' } }, st)).toBe(false);
    expect(evalCondition({ all: [{ flag: 'a' }, { companion: 'mainecoon' }] }, st)).toBe(true);
    expect(evalCondition({ any: [{ flag: 'zzz' }, { discovered: 'photo1' }] }, st)).toBe(true);
    expect(evalCondition(undefined, st)).toBe(true);
  });
});
