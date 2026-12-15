/** Minimal typed pub/sub used between game systems and the DOM UI. */
export interface GameEvents {
  interact: { id: string; x: number; y: number };
  nearInteractable: { id: string | null; label?: string };
  observe: { text: string; speaker?: string };
  hourChanged: { hour: number };
  regionEntered: { id: string; name: string };
  settingsChanged: Record<string, never>;
  saved: Record<string, never>;
  requestInteract: Record<string, never>;
}

type Handler<T> = (payload: T) => void;

export class EventBus {
  private handlers = new Map<keyof GameEvents, Set<Handler<unknown>>>();

  on<K extends keyof GameEvents>(type: K, fn: Handler<GameEvents[K]>): () => void {
    let set = this.handlers.get(type);
    if (!set) this.handlers.set(type, (set = new Set()));
    set.add(fn as Handler<unknown>);
    return () => set!.delete(fn as Handler<unknown>);
  }

  emit<K extends keyof GameEvents>(type: K, payload: GameEvents[K]) {
    this.handlers.get(type)?.forEach((fn) => fn(payload));
  }
}
