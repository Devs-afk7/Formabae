import Phaser from 'phaser';
import { nearestWalkable, resolveMove, type RegionDef } from '../world/Region';
import type { Facing } from '../characters/CharacterRig';

/**
 * Turns keyboard / touch / mouse input into movement for the couple.
 * Tap or click anywhere walkable to stroll there; WASD / arrows to steer.
 */
export class PlayerController {
  speed = 150;
  enabled = true;
  private keys: Record<string, Phaser.Input.Keyboard.Key> = {};
  private target: { x: number; y: number } | null = null;
  private onArrive: (() => void) | null = null;
  lastFacing: Facing = 'down';
  /** set by the scene each frame for velocity read-out */
  velocity = { x: 0, y: 0 };

  constructor(scene: Phaser.Scene, private region: RegionDef) {
    const kb = scene.input.keyboard;
    if (kb) {
      const k = Phaser.Input.Keyboard.KeyCodes;
      this.keys = kb.addKeys({
        up: k.UP, down: k.DOWN, left: k.LEFT, right: k.RIGHT,
        w: k.W, a: k.A, s: k.S, d: k.D,
      }, false) as Record<string, Phaser.Input.Keyboard.Key>;
    }
  }

  /** Walk to a world point (snapped to walkable ground). */
  walkTo(x: number, y: number, onArrive?: () => void) {
    this.target = nearestWalkable(this.region, x, y);
    this.onArrive = onArrive ?? null;
  }

  stop() {
    this.target = null;
    this.onArrive = null;
  }

  get hasTarget() {
    return this.target !== null;
  }

  /** Returns the new position. */
  update(dtMs: number, pos: { x: number; y: number }): { x: number; y: number } {
    const dt = dtMs / 1000;
    let vx = 0, vy = 0;
    if (this.enabled) {
      const K = this.keys;
      const down = (n: string) => K[n]?.isDown;
      if (down('left') || down('a')) vx -= 1;
      if (down('right') || down('d')) vx += 1;
      if (down('up') || down('w')) vy -= 1;
      if (down('down') || down('s')) vy += 1;
      if (vx || vy) this.target = null; // keyboard overrides tap target
      else if (this.target) {
        const dx = this.target.x - pos.x, dy = this.target.y - pos.y;
        const d = Math.hypot(dx, dy);
        if (d < 4) {
          const cb = this.onArrive;
          this.stop();
          cb?.();
        } else {
          vx = dx / d;
          vy = dy / d;
          // slow down on arrival
          const ease = Math.min(1, d / 40);
          vx *= ease;
          vy *= ease;
        }
      }
    }
    const len = Math.hypot(vx, vy);
    if (len > 1) {
      vx /= len;
      vy /= len;
    }
    const step = this.speed * dt;
    const next = resolveMove(this.region, pos.x, pos.y, vx * step, vy * step);
    const moved = { x: next.x - pos.x, y: next.y - pos.y };
    // stuck against something while tap-walking: give up gracefully
    if (this.target && Math.hypot(moved.x, moved.y) < 0.01 && (vx || vy)) this.stop();
    this.velocity = { x: moved.x / Math.max(dt, 1e-6), y: moved.y / Math.max(dt, 1e-6) };
    if (Math.abs(moved.x) > 0.01 || Math.abs(moved.y) > 0.01) {
      this.lastFacing = Math.abs(moved.x) > Math.abs(moved.y) * 0.8
        ? (moved.x < 0 ? 'left' : 'right')
        : (moved.y < 0 ? 'up' : 'down');
    }
    return next;
  }
}
