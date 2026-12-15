import { describe, it, expect } from 'vitest';
import { createInitialState, migrate, CURRENT_VERSION } from '../src/core/GameState';
import { SaveManager, MemoryStorage } from '../src/core/SaveManager';

describe('GameState', () => {
  it('initial state is current version and starts in the first meadow', () => {
    const s = createInitialState();
    expect(s.version).toBe(CURRENT_VERSION);
    expect(s.world.regionId).toBe('firstMeadow');
    expect(s.companion.id).toBeNull();
  });

  it('migrate fills missing fields of an old save without losing data', () => {
    const old = { version: 0, world: { regionId: 'sanctuary', x: 10, y: 20 }, story: { flags: { met: true } } };
    const s = migrate(old);
    expect(s.version).toBe(CURRENT_VERSION);
    expect(s.world.regionId).toBe('sanctuary');
    expect(s.world.x).toBe(10);
    expect(s.story.flags.met).toBe(true);
    expect(s.settings).toBeDefined();
    expect(Array.isArray(s.investigation.evidence)).toBe(true);
  });

  it('migrate returns initial state for non-objects', () => {
    expect(migrate(null).version).toBe(CURRENT_VERSION);
    expect(migrate('hello').world.regionId).toBe('firstMeadow');
    expect(migrate([1, 2]).world.regionId).toBe('firstMeadow');
  });
});

describe('Session.reset', () => {
  it('forgets progress but keeps settings', async () => {
    const { Session } = await import('../src/core/Session');
    const s = new Session();
    s.state.story.flags.openingDone = true;
    s.state.settings.reducedMotion = true;
    s.state.settings.musicVolume = 0.2;
    s.reset();
    expect(s.state.story.flags.openingDone).toBeUndefined();
    expect(s.state.settings.reducedMotion).toBe(true);
    expect(s.state.settings.musicVolume).toBe(0.2);
  });
});

describe('SaveManager', () => {
  it('load with nothing stored returns initial state', () => {
    const m = new SaveManager(new MemoryStorage());
    expect(m.load().world.regionId).toBe('firstMeadow');
  });

  it('round-trips a save', () => {
    const storage = new MemoryStorage();
    const m = new SaveManager(storage);
    const s = createInitialState();
    s.world.x = 123;
    s.story.flags.met = true;
    m.save(s);
    const loaded = new SaveManager(storage).load();
    expect(loaded.world.x).toBe(123);
    expect(loaded.story.flags.met).toBe(true);
  });

  it('corrupted JSON yields a fresh state, not a crash', () => {
    const storage = new MemoryStorage();
    storage.setItem('atlas-of-elsewhere/save', '{not json');
    expect(new SaveManager(storage).load().version).toBe(CURRENT_VERSION);
  });

  it('clear removes the save', () => {
    const storage = new MemoryStorage();
    const m = new SaveManager(storage);
    m.save(createInitialState());
    m.clear();
    expect(storage.getItem('atlas-of-elsewhere/save')).toBeNull();
  });
});
