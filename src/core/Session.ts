import type { GameState } from './GameState';
import { SaveManager, browserStorage } from './SaveManager';
import { EventBus } from './EventBus';

/**
 * The live playthrough: state + persistence + event bus, shared by
 * Phaser scenes and the DOM UI. One instance per page load.
 */
export class Session {
  readonly saves: SaveManager;
  readonly bus = new EventBus();
  state: GameState;
  private dirty = false;

  constructor() {
    this.saves = new SaveManager(browserStorage());
    this.state = this.saves.load();
  }

  markDirty() {
    this.dirty = true;
  }

  saveNow() {
    this.saves.save(this.state);
    this.dirty = false;
    this.bus.emit('saved', {});
  }

  saveIfDirty() {
    if (this.dirty) this.saveNow();
  }

  /** Start the journey over. Player preferences (sound, motion, text size) are kept. */
  reset() {
    const settings = { ...this.state.settings };
    this.saves.clear();
    this.state = this.saves.load();
    this.state.settings = settings;
    this.saveNow();
  }
}

export const session = new Session();
