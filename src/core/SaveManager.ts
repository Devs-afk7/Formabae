import { migrate, type GameState } from './GameState';

export const SAVE_KEY = 'atlas-of-elsewhere/save';

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** In-memory storage for tests and for browsers where localStorage is blocked. */
export class MemoryStorage implements KeyValueStorage {
  private map = new Map<string, string>();
  getItem(key: string) {
    return this.map.has(key) ? this.map.get(key)! : null;
  }
  setItem(key: string, value: string) {
    this.map.set(key, value);
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
}

export function browserStorage(): KeyValueStorage {
  try {
    const probe = '__atlas_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return new MemoryStorage();
  }
}

export class SaveManager {
  constructor(private storage: KeyValueStorage) {}

  hasSave(): boolean {
    return this.storage.getItem(SAVE_KEY) !== null;
  }

  load(): GameState {
    const text = this.storage.getItem(SAVE_KEY);
    if (text === null) return migrate(undefined);
    try {
      return migrate(JSON.parse(text));
    } catch {
      return migrate(undefined);
    }
  }

  save(state: GameState): void {
    state.updatedAt = Date.now();
    try {
      this.storage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {
      /* quota or privacy mode: keep playing without persistence */
    }
  }

  clear(): void {
    this.storage.removeItem(SAVE_KEY);
  }
}
