import Phaser from 'phaser';
import type { CharacterRig, Facing } from '../characters/CharacterRig';
import type { CouplePair } from '../characters/CouplePair';
import type { Conversation, DialogueNode } from '../core/Dialogue';
import { ui } from '../ui/Hud';
import { session } from '../core/Session';
import type { Expression } from '../characters/defs';

export type CueHandler = (cue: string, node: DialogueNode) => void | Promise<void>;

/**
 * Promise-based helpers for scripted moments: camera moves, walking a single
 * character, playing a conversation with expressions and cues.
 */
export class Director {
  cueHandler: CueHandler = () => {};

  constructor(private scene: Phaser.Scene, private pair: CouplePair) {}

  private get rm() {
    return session.state.settings.reducedMotion;
  }

  wait(ms: number): Promise<void> {
    return new Promise((r) => this.scene.time.delayedCall(this.rm ? Math.min(ms, 200) : ms, () => r()));
  }

  tween(cfg: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((r) => {
      this.scene.tweens.add({ ...cfg, duration: this.rm ? Math.min(Number(cfg.duration ?? 0), 250) : cfg.duration, onComplete: () => r() });
    });
  }

  /** Smoothly move/zoom the camera to look at a world point. */
  pan(x: number, y: number, zoom: number, ms: number): Promise<void> {
    const cam = this.scene.cameras.main;
    cam.stopFollow();
    const d = this.rm ? 1 : ms;
    cam.pan(x, y, d, 'Sine.easeInOut', true);
    cam.zoomTo(zoom, d, 'Sine.easeInOut', true);
    return this.wait(d + 20);
  }

  /** Walk one character (inside the pair container) to a local position. */
  async walk(rig: CharacterRig, toX: number, toY: number, speed = 70, faceEnd?: Facing) {
    const dx = toX - rig.x;
    const dy = toY - rig.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return;
    rig.setFacing(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down');
    rig.setPose('walk');
    rig.setData('scriptSpeed', speed);
    await this.tween({ targets: rig, x: toX, y: toY, duration: (dist / speed) * 1000, ease: 'Linear' });
    rig.setPose('stand');
    rig.setData('scriptSpeed', 0);
    if (faceEnd) rig.setFacing(faceEnd);
  }

  /** Play a conversation; expressions and cues are applied as nodes appear. */
  say(conv: Conversation): Promise<void> {
    const { cosmica, neilu } = this.pair;
    return ui.playConversation(conv, {
      onNode: (node, _text, expr) => {
        const speaker = node.speaker === 'cosmica' ? cosmica : node.speaker === 'neilu' ? neilu : null;
        const listener = speaker === cosmica ? neilu : speaker === neilu ? cosmica : null;
        if (speaker && expr) speaker.setExpression(expr as Expression);
        if (listener && node.listenerExpr) listener.setExpression(node.listenerExpr as Expression);
        if (node.cue) void this.cueHandler(node.cue, node);
      },
    });
  }
}
