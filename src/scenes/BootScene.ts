import Phaser from 'phaser';
import { paintCharacter } from '../render/characterArt';
import { paintNature } from '../render/natureArt';
import { COSMICA, NEILU } from '../characters/defs';

/** Paints every shared texture, then hands over to the world. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create() {
    paintCharacter(this, COSMICA);
    paintCharacter(this, NEILU);
    paintNature(this);
    this.scene.start('world');
  }
}
