import Phaser from 'phaser';
import { canvasTex, ellipse, linear, radial } from './canvasTex';
import { C } from './palette';
import { mulberry32, range } from '../core/rng';

/** Textures for Willowbrook Trail: birches, a willow, reeds, bridge, signpost, stepping stones. */
export function paintBrook(scene: Phaser.Scene) {
  // birch: white bark with dark lenticels, airy yellow-green crown
  for (let v = 0; v < 2; v++) {
    const w = 130, h = 260;
    canvasTex(scene, `birch${v}`, w, h, (ctx) => {
      const rng = mulberry32(700 + v);
      const cx = w / 2;
      ctx.fillStyle = linear(ctx, cx - 6, 0, cx + 6, 0, [[0, '#f3efe6'], [1, '#cfc8bb']]);
      ctx.beginPath();
      ctx.moveTo(cx - 7, h);
      ctx.lineTo(cx - 4, 70);
      ctx.lineTo(cx + 4, 70);
      ctx.lineTo(cx + 7, h);
      ctx.fill();
      ctx.fillStyle = '#3b3631';
      for (let y = 80; y < h - 6; y += range(rng, 8, 16)) {
        ctx.fillRect(cx - range(rng, 2, 6), y, range(rng, 3, 8), 1.6);
      }
      const greens = ['#a9bf7f', '#c3d4a0', '#8fae6c', '#d8dfa8'];
      for (let i = 0; i < 60; i++) {
        const a = rng() * Math.PI * 2;
        const r = Math.sqrt(rng()) * 48;
        const x = cx + Math.cos(a) * r;
        const y = 70 + Math.sin(a) * r * 1.05;
        ctx.fillStyle = greens[i % greens.length];
        ctx.globalAlpha = 0.85;
        ellipse(ctx, x, y, range(rng, 5, 10), range(rng, 4, 7), rng() * 3);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
  }

  // willow: drooping curtain of fronds
  canvasTex(scene, 'willow', 230, 260, (ctx) => {
    const rng = mulberry32(730);
    const w = 230, h = 260, cx = w / 2;
    ctx.fillStyle = linear(ctx, cx - 12, 0, cx + 12, 0, [[0, C.bark], [1, C.barkDark]]);
    ctx.beginPath();
    ctx.moveTo(cx - 14, h);
    ctx.quadraticCurveTo(cx - 4, h - 70, cx - 10, h - 140);
    ctx.lineTo(cx + 10, h - 140);
    ctx.quadraticCurveTo(cx + 4, h - 70, cx + 15, h);
    ctx.fill();
    ctx.fillStyle = radial(ctx, cx, 80, 100, [[0, '#9cb59a'], [1, '#5f7d63']]);
    ellipse(ctx, cx, 80, 95, 60);
    ctx.fill();
    ctx.lineCap = 'round';
    for (let i = 0; i < 140; i++) {
      const x = cx + range(rng, -100, 100);
      const top = 60 + Math.abs(x - cx) * 0.25 + range(rng, -10, 10);
      const len = range(rng, 80, 170) * (1 - Math.abs(x - cx) / 160);
      ctx.strokeStyle = ['#7f9e86', '#a9c0a4', '#5f7d63', '#c3d4bd'][i % 4];
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = range(rng, 1.4, 2.8);
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.quadraticCurveTo(x + range(rng, -6, 6), top + len * 0.6, x + range(rng, -10, 10), top + len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });

  // reeds & cattails
  canvasTex(scene, 'reeds', 40, 60, (ctx) => {
    const rng = mulberry32(760);
    for (let i = 0; i < 9; i++) {
      const x = 20 + range(rng, -12, 12);
      const top = range(rng, 4, 20);
      ctx.strokeStyle = i % 2 ? '#6f8f55' : '#8a9f5e';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x, 60);
      ctx.quadraticCurveTo(x + range(rng, -4, 4), 35, x + range(rng, -5, 5), top);
      ctx.stroke();
      if (i % 3 === 0) {
        ctx.fillStyle = '#6b4a33';
        ellipse(ctx, x, top + 6, 2, 5);
        ctx.fill();
      }
    }
  });

  // wooden footbridge (seen from above, planks across)
  canvasTex(scene, 'bridge', 240, 90, (ctx) => {
    const rng = mulberry32(780);
    ctx.fillStyle = 'rgba(20,30,25,0.25)';
    ctx.fillRect(4, 14, 232, 72);
    for (let x = 6; x < 234; x += 14) {
      ctx.fillStyle = rng() < 0.5 ? '#9c7a58' : '#8b6b4c';
      ctx.fillRect(x, 10 + range(rng, -1, 1), 13, 70);
      ctx.fillStyle = 'rgba(60,40,25,0.4)';
      ctx.fillRect(x + 12, 10, 1, 70);
    }
    // rails
    ctx.fillStyle = '#6f5238';
    ctx.fillRect(0, 4, 240, 7);
    ctx.fillRect(0, 79, 240, 7);
    for (const x of [6, 118, 228]) {
      ctx.fillRect(x, 0, 7, 14);
      ctx.fillRect(x, 75, 7, 15);
    }
  });

  // the blank signpost
  canvasTex(scene, 'signpost', 90, 120, (ctx) => {
    ctx.fillStyle = linear(ctx, 40, 0, 50, 0, [[0, '#7a5c41'], [1, '#5b4636']]);
    ctx.fillRect(41, 18, 8, 102);
    const arm = (y: number, dir: number, tilt: number) => {
      ctx.save();
      ctx.translate(45, y);
      ctx.rotate(tilt);
      ctx.fillStyle = '#a88663';
      ctx.beginPath();
      if (dir > 0) {
        ctx.moveTo(0, -7); ctx.lineTo(36, -7); ctx.lineTo(43, 0); ctx.lineTo(36, 7); ctx.lineTo(0, 7);
      } else {
        ctx.moveTo(0, -7); ctx.lineTo(-36, -7); ctx.lineTo(-43, 0); ctx.lineTo(-36, 7); ctx.lineTo(0, 7);
      }
      ctx.fill();
      // scraped-out letters
      ctx.strokeStyle = 'rgba(244,239,225,0.55)';
      ctx.lineWidth = 0.8;
      for (let i = 0; i < 9; i++) {
        const x = (dir > 0 ? 6 : -34) + i * 3.2;
        ctx.beginPath();
        ctx.moveTo(x, -3 + (i % 2));
        ctx.lineTo(x + 2.5, 3 - (i % 2));
        ctx.stroke();
      }
      ctx.restore();
    };
    arm(26, 1, -0.05);
    arm(40, -1, 0.08);
    arm(56, 1, 0.1);
    arm(70, -1, -0.04);
  });

  // an old photograph lying in the lilies (lake, tree, bench at sunset)
  canvasTex(scene, 'photo', 30, 26, (ctx) => {
    ctx.save();
    ctx.translate(15, 13);
    ctx.rotate(-0.18);
    ctx.fillStyle = 'rgba(20,30,25,0.25)';
    ctx.fillRect(-12, -9, 26, 22);
    ctx.fillStyle = '#f6f0df';
    ctx.fillRect(-13, -11, 26, 22);
    ctx.fillStyle = linear(ctx, 0, -9, 0, 5, [[0, '#f0b27a'], [0.6, '#e8c08a'], [1, '#7fa3a1']]);
    ctx.fillRect(-11, -9, 22, 15);
    ctx.fillStyle = '#3c4a3a';
    ellipse(ctx, 5, -3, 5, 4);
    ctx.fill();
    ctx.fillRect(4.4, -1, 1.2, 6);
    ctx.fillStyle = '#5b4636';
    ctx.fillRect(-4, 3, 7, 1.2);
    ctx.restore();
  });

  // stepping stones across water (flat)
  canvasTex(scene, 'steppingStones', 120, 60, (ctx) => {
    for (const [x, y, rx] of [[18, 30, 14], [48, 24, 13], [76, 34, 14], [104, 28, 12]] as [number, number, number][]) {
      ctx.fillStyle = 'rgba(20,30,25,0.3)';
      ellipse(ctx, x + 2, y + 3, rx, rx * 0.6);
      ctx.fill();
      ctx.fillStyle = linear(ctx, 0, y - 8, 0, y + 8, [[0, '#c9ccc0'], [1, '#8b9287']]);
      ellipse(ctx, x, y, rx, rx * 0.6);
      ctx.fill();
    }
    // the tiny brass compass on the middle stone
    ctx.fillStyle = '#c9a24e';
    ellipse(ctx, 48, 22, 4, 3);
    ctx.fill();
    ctx.fillStyle = '#f4efe1';
    ellipse(ctx, 48, 22, 2.6, 1.9);
    ctx.fill();
  });
}
