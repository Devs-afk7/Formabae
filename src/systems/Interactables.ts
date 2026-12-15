import Phaser from 'phaser';

export interface Interactable {
  id: string;
  x: number;
  y: number;
  label: string;
  radius: number;
  sprite?: Phaser.GameObjects.Image;
  enabled: boolean;
}

/**
 * Tracks things in the world you can look at or use. Shows a soft
 * marker over the nearest one, triggers on E / Space / tap.
 */
export class InteractionSystem {
  private list: Interactable[] = [];
  private marker: Phaser.GameObjects.Image;
  nearest: Interactable | null = null;
  onTrigger: (it: Interactable) => void = () => {};
  onNearChange: (it: Interactable | null) => void = () => {};
  /** called when the player taps an interactable from afar */
  onTapFar: (it: Interactable) => void = () => {};

  constructor(scene: Phaser.Scene) {
    this.marker = scene.add.image(0, 0, 'softGlow').setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xf2d48f).setAlpha(0).setDepth(8500).setScale(0.5);
    const kb = scene.input.keyboard;
    kb?.on('keydown-E', () => this.triggerNearest());
    kb?.on('keydown-SPACE', () => this.triggerNearest());
    kb?.on('keydown-ENTER', () => this.triggerNearest());
  }

  add(it: Omit<Interactable, 'enabled'> & { enabled?: boolean }) {
    const full: Interactable = { enabled: true, ...it };
    this.list.push(full);
    if (full.sprite) {
      full.sprite.setInteractive({ useHandCursor: true, pixelPerfect: false });
      full.sprite.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        if (!full.enabled) return;
        if (this.nearest === full) this.onTrigger(full);
        else this.onTapFar(full);
      });
    }
    return full;
  }

  get(id: string) {
    return this.list.find((i) => i.id === id);
  }

  triggerNearest() {
    if (this.nearest && this.nearest.enabled) this.onTrigger(this.nearest);
  }

  update(px: number, py: number, timeMs: number, reducedMotion: boolean) {
    let best: Interactable | null = null;
    let bestD = Infinity;
    for (const it of this.list) {
      if (!it.enabled) continue;
      const d = Math.hypot(it.x - px, it.y - py);
      if (d < it.radius && d < bestD) {
        best = it;
        bestD = d;
      }
    }
    if (best !== this.nearest) {
      this.nearest = best;
      this.onNearChange(best);
    }
    if (best) {
      const h = best.sprite ? best.sprite.displayHeight : 40;
      const pulse = reducedMotion ? 0 : Math.sin(timeMs / 380) * 0.08;
      this.marker.setPosition(best.x, best.y - h - 10).setAlpha(0.75).setScale(0.42 + pulse);
    } else this.marker.setAlpha(0);
  }
}
