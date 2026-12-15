import Phaser from 'phaser';
import { canvasTex, ellipse, linear, radial } from './canvasTex';
import { C } from './palette';
import { mulberry32, range } from '../core/rng';

/** Wildwood + Mistfalls textures: pines, mushrooms, bluebells, mossy rocks, falling water, mist, chairs. */
export function paintForest(scene: Phaser.Scene) {
  // pines: layered painterly tiers
  for (let v = 0; v < 3; v++) {
    const w = 140, h = 270;
    canvasTex(scene, `pine${v}`, w, h, (ctx) => {
      const rng = mulberry32(900 + v);
      const cx = w / 2;
      ctx.fillStyle = C.barkDark;
      ctx.fillRect(cx - 6, h - 46, 12, 46);
      const tiers = 6;
      for (let i = 0; i < tiers; i++) {
        const t = i / (tiers - 1);
        const y = 30 + t * (h - 90);
        const half = 14 + t * 52;
        const col = [C.forestDeep, C.forest, '#3f5f46', '#4e6e55'][(i + v) % 4];
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(cx, y - 34);
        ctx.quadraticCurveTo(cx - half * 0.4, y, cx - half, y + 26);
        ctx.quadraticCurveTo(cx, y + 18, cx + half, y + 26);
        ctx.quadraticCurveTo(cx + half * 0.4, y, cx, y - 34);
        ctx.fill();
        ctx.strokeStyle = 'rgba(195,212,189,0.28)';
        ctx.lineWidth = 1.4;
        for (let k = 0; k < 6; k++) {
          const sx = cx + range(rng, -half * 0.7, half * 0.7);
          ctx.beginPath();
          ctx.moveTo(sx, y + range(rng, -6, 14));
          ctx.lineTo(sx + range(rng, -8, 8), y + range(rng, 10, 22));
          ctx.stroke();
        }
      }
    });
  }

  // forest-floor details
  canvasTex(scene, 'mushrooms', 40, 30, (ctx) => {
    for (const [x, y, s] of [[12, 26, 1], [24, 28, 0.75], [31, 25, 0.6]] as [number, number, number][]) {
      ctx.fillStyle = '#efe3c8';
      ctx.fillRect(x - 2 * s, y - 9 * s, 4 * s, 9 * s);
      ctx.fillStyle = '#c9654a';
      ctx.beginPath();
      ctx.ellipse(x, y - 9 * s, 8 * s, 6 * s, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#faf6ec';
      for (const [dx, dy] of [[-3, -2], [2, -4], [4, -1]]) {
        ellipse(ctx, x + dx * s, y - 9 * s + dy * s, 1.1 * s, 1 * s);
        ctx.fill();
      }
    }
  });
  canvasTex(scene, 'glowShroom', 24, 22, (ctx) => {
    ctx.fillStyle = radial(ctx, 12, 10, 12, [[0, 'rgba(190,240,220,0.9)'], [1, 'rgba(190,240,220,0)']]);
    ctx.fillRect(0, 0, 24, 22);
    ctx.fillStyle = '#e8f4ec';
    ctx.fillRect(11, 11, 2.4, 9);
    ctx.fillStyle = '#9fe0c8';
    ctx.beginPath();
    ctx.ellipse(12, 11, 6, 4.5, 0, Math.PI, 0);
    ctx.fill();
  });
  canvasTex(scene, 'bluebells', 36, 34, (ctx) => {
    const rng = mulberry32(950);
    for (let i = 0; i < 5; i++) {
      const x = 8 + i * 5 + range(rng, -2, 2);
      ctx.strokeStyle = '#5f7d4f';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, 34);
      ctx.quadraticCurveTo(x + 3, 18, x + 6, 10);
      ctx.stroke();
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = k % 2 ? '#8e9ed6' : '#a7b2e0';
        ellipse(ctx, x + 6 - k * 1.5, 12 + k * 5, 2, 2.6);
        ctx.fill();
      }
    }
  });
  canvasTex(scene, 'mossRock', 70, 44, (ctx) => {
    ctx.fillStyle = 'rgba(20,30,25,0.25)';
    ellipse(ctx, 35, 40, 32, 5);
    ctx.fill();
    ctx.fillStyle = linear(ctx, 0, 6, 0, 40, [[0, '#a5ab9c'], [1, '#6c7468']]);
    ctx.beginPath();
    ctx.moveTo(6, 40);
    ctx.quadraticCurveTo(4, 10, 32, 6);
    ctx.quadraticCurveTo(64, 6, 66, 40);
    ctx.fill();
    ctx.fillStyle = 'rgba(95,125,79,0.85)';
    ctx.beginPath();
    ctx.moveTo(12, 18);
    ctx.quadraticCurveTo(34, 2, 60, 18);
    ctx.quadraticCurveTo(36, 14, 12, 18);
    ctx.fill();
  });
  canvasTex(scene, 'stump', 50, 36, (ctx) => {
    ctx.fillStyle = linear(ctx, 0, 10, 0, 34, [[0, '#8b6b4c'], [1, '#5b4636']]);
    ctx.fillRect(10, 12, 30, 22);
    ctx.fillStyle = '#c9a57a';
    ellipse(ctx, 25, 12, 15, 6);
    ctx.fill();
    ctx.strokeStyle = '#8b6b4c';
    ctx.lineWidth = 0.8;
    for (const r of [3, 6, 9, 12]) {
      ellipse(ctx, 25, 12, r, r * 0.4);
      ctx.stroke();
    }
  });
  // survey marker post with a brass plate
  canvasTex(scene, 'surveyMarker', 40, 70, (ctx) => {
    ctx.fillStyle = linear(ctx, 10, 0, 30, 0, [[0, '#b8bdb0'], [1, '#7d8579']]);
    ctx.beginPath();
    ctx.roundRect(11, 8, 18, 62, [6, 6, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#c9a24e';
    ctx.fillRect(13, 20, 14, 10);
    ctx.fillStyle = 'rgba(95,125,79,0.85)';
    ellipse(ctx, 20, 30, 9, 4);
    ctx.fill();
  });

  // falling water strip (tiled vertically, scrolled for motion)
  canvasTex(scene, 'fallsStreak', 64, 128, (ctx) => {
    const rng = mulberry32(970);
    ctx.fillStyle = 'rgba(200,225,225,0.55)';
    ctx.fillRect(0, 0, 64, 128);
    for (let i = 0; i < 40; i++) {
      const x = rng() * 64;
      const y = rng() * 128;
      ctx.strokeStyle = rng() < 0.5 ? 'rgba(255,255,255,0.75)' : 'rgba(126,163,161,0.6)';
      ctx.lineWidth = range(rng, 1, 3);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + range(rng, -1, 1), y + range(rng, 12, 30));
      ctx.stroke();
    }
  });

  // the folding chairs (two, side by side) and a folded bundle
  canvasTex(scene, 'chairs', 90, 56, (ctx) => {
    const chair = (cx: number, fabric: string) => {
      ctx.strokeStyle = '#6f5238';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 14, 54); ctx.lineTo(cx + 12, 30);
      ctx.moveTo(cx + 14, 54); ctx.lineTo(cx - 12, 30);
      ctx.stroke();
      ctx.fillStyle = fabric;
      ctx.beginPath();
      ctx.roundRect(cx - 15, 6, 30, 24, 4); // backrest
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(cx - 15, 22, 30, 3);
      ctx.fillStyle = fabric;
      ctx.beginPath();
      ctx.roundRect(cx - 16, 28, 32, 9, 3); // seat
      ctx.fill();
      ctx.strokeStyle = '#6f5238';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx - 16, 6); ctx.lineTo(cx - 16, 36);
      ctx.moveTo(cx + 16, 6); ctx.lineTo(cx + 16, 36);
      ctx.stroke();
    };
    chair(24, '#a9c0a4');
    chair(66, '#efe3c8');
  });

  // a little cairn marking the viewpoint
  canvasTex(scene, 'viewpointMark', 36, 40, (ctx) => {
    for (const [y, rx] of [[34, 14], [25, 11], [17, 8], [10, 5]] as [number, number][]) {
      ctx.fillStyle = linear(ctx, 0, y - 5, 0, y + 5, [[0, '#c9ccc0'], [1, '#8b9287']]);
      ellipse(ctx, 18, y, rx, 5);
      ctx.fill();
    }
  });

  // front layer of the chairs (crossed legs + seat edge), drawn over the sitters
  canvasTex(scene, 'chairsFront', 90, 56, (ctx) => {
    const front = (cx: number, fabric: string) => {
      ctx.strokeStyle = '#6f5238';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 15, 55); ctx.lineTo(cx + 13, 34);
      ctx.moveTo(cx + 15, 55); ctx.lineTo(cx - 13, 34);
      ctx.stroke();
      ctx.fillStyle = fabric;
      ctx.beginPath();
      ctx.roundRect(cx - 17, 33, 34, 5, 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.fillRect(cx - 17, 36, 34, 2);
      ctx.fillStyle = '#6f5238';
      ellipse(ctx, cx - 17, 35.5, 2, 2);
      ctx.fill();
      ellipse(ctx, cx + 17, 35.5, 2, 2);
      ctx.fill();
    };
    front(24, '#a9c0a4');
    front(66, '#efe3c8');
  });

  // mist puff
  canvasTex(scene, 'mist', 64, 40, (ctx) => {
    ctx.fillStyle = radial(ctx, 32, 20, 30, [[0, 'rgba(244,250,250,0.8)'], [1, 'rgba(244,250,250,0)']]);
    ctx.fillRect(0, 0, 64, 40);
  });
  // butterfly (two wing frames as one tinted texture, flapped by scaleX)
  canvasTex(scene, 'butterfly', 14, 10, (ctx) => {
    ctx.fillStyle = '#f2d48f';
    ellipse(ctx, 4, 4, 3.6, 3);
    ctx.fill();
    ellipse(ctx, 10, 4, 3.6, 3);
    ctx.fill();
    ctx.fillStyle = '#e9b8a8';
    ellipse(ctx, 4.5, 7.5, 2.4, 2);
    ctx.fill();
    ellipse(ctx, 9.5, 7.5, 2.4, 2);
    ctx.fill();
    ctx.fillStyle = '#3c2e24';
    ctx.fillRect(6.6, 2, 0.8, 7);
  });
}
