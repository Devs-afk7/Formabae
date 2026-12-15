import Phaser from 'phaser';
import { paintCharacter } from '../render/characterArt';
import { paintNature } from '../render/natureArt';
import { paintBrook } from '../render/brookArt';
import { paintSanctuary } from '../render/sanctuaryArt';
import { paintAnimals } from '../render/animalArt';
import { ANIMALS } from '../data/animals';
import { paintForest } from '../render/forestArt';
import { paintCamp } from '../render/campArt';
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
    paintBrook(this);
    paintSanctuary(this);
    paintAnimals(this, ANIMALS);
    paintForest(this);
    paintCamp(this);
    this.scene.start('world');
  }
}
