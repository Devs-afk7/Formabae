import Phaser from 'phaser';
import { canvasTex, ellipse, linear } from './canvasTex';
import { C } from './palette';
import { mulberry32, range } from '../core/rng';

/** Textures for the Meadow Sanctuary (and the fallen log on Willowbrook). */
export function paintSanctuary(scene: Phaser.Scene) {
  // short wooden fence segment
  canvasTex(scene, 'fence', 120, 46, (ctx) => {
    ctx.fillStyle = '#8b6b4c';
    ctx.fillRect(0, 12, 120, 6);
    ctx.fillRect(0, 26, 120, 6);
    for (const x of [6, 60, 112]) {
      ctx.fillStyle = linear(ctx, x - 4, 0, x + 4, 0, [[0, '#9c7a58'], [1, '#6f5238']]);
      ctx.fillRect(x - 4, 4, 8, 42);
      ctx.fillStyle = '#6f5238';
      ellipse(ctx, x, 4, 4, 2);
      ctx.fill();
    }
  });

  // keeper's hut: cream walls, sage door, mossy roof
  canvasTex(scene, 'hut', 200, 190, (ctx) => {
    ctx.fillStyle = 'rgba(20,30,25,0.25)';
    ellipse(ctx, 100, 182, 92, 10);
    ctx.fill();
    ctx.fillStyle = linear(ctx, 0, 80, 0, 180, [[0, '#efe3c8'], [1, '#d9c9a6']]);
    ctx.fillRect(28, 82, 144, 98);
    ctx.strokeStyle = 'rgba(91,70,54,0.35)';
    ctx.lineWidth = 1;
    for (let y = 90; y < 180; y += 12) {
      ctx.beginPath();
      ctx.moveTo(28, y);
      ctx.lineTo(172, y);
      ctx.stroke();
    }
    // door
    ctx.fillStyle = '#6f8f7c';
    ctx.beginPath();
    ctx.roundRect(84, 116, 32, 64, [14, 14, 0, 0]);
    ctx.fill();
    ctx.fillStyle = C.gold;
    ellipse(ctx, 110, 150, 2, 2);
    ctx.fill();
    // windows
    for (const x of [44, 132]) {
      ctx.fillStyle = '#f2d48f';
      ctx.fillRect(x, 108, 24, 22);
      ctx.strokeStyle = '#6f5238';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, 108, 24, 22);
      ctx.beginPath();
      ctx.moveTo(x + 12, 108);
      ctx.lineTo(x + 12, 130);
      ctx.stroke();
    }
    // roof
    ctx.fillStyle = linear(ctx, 0, 10, 0, 90, [[0, '#5f7d4f'], [1, '#3f5a3a']]);
    ctx.beginPath();
    ctx.moveTo(10, 92);
    ctx.lineTo(100, 14);
    ctx.lineTo(190, 92);
    ctx.closePath();
    ctx.fill();
    const rng = mulberry32(55);
    for (let i = 0; i < 60; i++) {
      const t = rng();
      const x = 20 + t * 160;
      const top = 92 - (1 - Math.abs(t - 0.5) * 2) * 76;
      const y = range(rng, top + 4, 90);
      ctx.fillStyle = rng() < 0.5 ? 'rgba(156,181,154,0.6)' : 'rgba(31,51,38,0.35)';
      ellipse(ctx, x, y, range(rng, 3, 7), range(rng, 2, 4));
      ctx.fill();
    }
    // chimney
    ctx.fillStyle = '#9b8b78';
    ctx.fillRect(140, 30, 14, 34);
  });

  canvasTex(scene, 'hayBale', 60, 40, (ctx) => {
    ctx.fillStyle = 'rgba(20,30,25,0.25)';
    ellipse(ctx, 30, 36, 28, 5);
    ctx.fill();
    ctx.fillStyle = linear(ctx, 0, 4, 0, 36, [[0, '#f2d48f'], [1, '#c9a24e']]);
    ctx.beginPath();
    ctx.roundRect(4, 6, 52, 30, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(140,110,50,0.6)';
    const rng = mulberry32(66);
    for (let i = 0; i < 40; i++) {
      const x = range(rng, 8, 52), y = range(rng, 10, 32);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + range(rng, -5, 5), y + range(rng, -2, 2));
      ctx.stroke();
    }
    ctx.strokeStyle = '#8b6b4c';
    ctx.lineWidth = 2;
    for (const x of [18, 42]) {
      ctx.beginPath();
      ctx.moveTo(x, 6);
      ctx.lineTo(x, 36);
      ctx.stroke();
    }
  });

  canvasTex(scene, 'burrow', 56, 30, (ctx) => {
    ctx.fillStyle = '#8a7356';
    ellipse(ctx, 28, 18, 26, 11);
    ctx.fill();
    ctx.fillStyle = '#3c2e24';
    ellipse(ctx, 28, 19, 10, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(95,125,79,0.7)';
    for (const x of [8, 46]) {
      ellipse(ctx, x, 12, 6, 3);
      ctx.fill();
    }
  });

  canvasTex(scene, 'sandPatch', 260, 150, (ctx) => {
    ctx.fillStyle = 'rgba(232,210,160,0.9)';
    ellipse(ctx, 130, 75, 125, 70);
    ctx.fill();
    const rng = mulberry32(77);
    ctx.strokeStyle = 'rgba(200,170,110,0.7)';
    for (let i = 0; i < 16; i++) {
      const y = 25 + i * 7;
      ctx.beginPath();
      ctx.moveTo(30 + range(rng, 0, 30), y);
      ctx.quadraticCurveTo(130, y + range(rng, -6, 6), 230 - range(rng, 0, 30), y);
      ctx.stroke();
    }
  });

  canvasTex(scene, 'fern', 50, 40, (ctx) => {
    const rng = mulberry32(88);
    for (let i = 0; i < 7; i++) {
      const ang = -Math.PI / 2 + range(rng, -1.1, 1.1);
      const len = range(rng, 18, 30);
      const ex = 25 + Math.cos(ang) * len, ey = 40 + Math.sin(ang) * len;
      ctx.strokeStyle = i % 2 ? '#5f7d4f' : '#7f9d63';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(25, 40);
      ctx.quadraticCurveTo((25 + ex) / 2 + 4, (40 + ey) / 2, ex, ey);
      ctx.stroke();
      for (let k = 1; k < 7; k++) {
        const px = 25 + (ex - 25) * (k / 7), py = 40 + (ey - 40) * (k / 7);
        ctx.fillStyle = ctx.strokeStyle;
        ellipse(ctx, px - 2, py, 3, 1.2, ang + 0.8);
        ctx.fill();
        ellipse(ctx, px + 2, py, 3, 1.2, ang - 0.8);
        ctx.fill();
      }
    }
  });

  canvasTex(scene, 'log', 110, 40, (ctx) => {
    ctx.fillStyle = 'rgba(20,30,25,0.25)';
    ellipse(ctx, 55, 34, 52, 6);
    ctx.fill();
    ctx.fillStyle = linear(ctx, 0, 6, 0, 34, [[0, '#8b6b4c'], [1, '#5b4636']]);
    ctx.beginPath();
    ctx.roundRect(8, 8, 92, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#c9a57a';
    ellipse(ctx, 98, 20, 7, 12);
    ctx.fill();
    ctx.fillStyle = '#3c2e24';
    ellipse(ctx, 98, 20, 4, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(95,125,79,0.65)';
    ellipse(ctx, 40, 9, 16, 4);
    ctx.fill();
  });

  canvasTex(scene, 'sanctuaryArch', 160, 150, (ctx) => {
    ctx.fillStyle = '#6f5238';
    ctx.fillRect(10, 30, 10, 120);
    ctx.fillRect(140, 30, 10, 120);
    ctx.fillStyle = '#9c7a58';
    ctx.beginPath();
    ctx.roundRect(0, 18, 160, 30, 6);
    ctx.fill();
    // carved animal silhouettes instead of words
    ctx.fillStyle = '#f4efe1';
    const paw = (x: number) => {
      ellipse(ctx, x, 36, 4, 3.4);
      ctx.fill();
      for (const [dx, dy] of [[-4, -5], [0, -6.5], [4, -5]]) {
        ellipse(ctx, x + dx, 36 + dy, 1.6, 1.8);
        ctx.fill();
      }
    };
    [40, 80, 120].forEach(paw);
    // climbing roses
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = i % 3 ? '#7f9d63' : '#f4efe1';
      ellipse(ctx, i % 2 ? 15 : 145, 50 + i * 5, 4, 3);
      ctx.fill();
    }
  });
}
