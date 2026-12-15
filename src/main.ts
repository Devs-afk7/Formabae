import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { WorldScene } from './scenes/WorldScene';
import { StarsScene } from './scenes/StarsScene';
import { ui } from './ui/Hud';

ui.mount();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#1f3326',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
  },
  render: { antialias: true, pixelArt: false, roundPixels: false },
  input: { activePointers: 2 },
  scene: [BootScene, WorldScene, StarsScene],
});

// Test hook: lets automated checks step the game when the tab is in the background.
if (import.meta.env.DEV) (window as unknown as { __game: Phaser.Game }).__game = game;
