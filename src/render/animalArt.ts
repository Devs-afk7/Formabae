import Phaser from 'phaser';
import { canvasTex, ellipse, linear, radial } from './canvasTex';
import type { AnimalDef } from '../data/animals';
import { mulberry32, range } from '../core/rng';

/**
 * One parametric painter for every animal: side-view body, legs, tail,
 * and a front-facing head (cute 3/4 style) with separate expression faces.
 */
export const ANIMAL_EXPRESSIONS = ['neutral', 'happy', 'blink', 'love', 'curious'] as const;
export type AnimalExpression = (typeof ANIMAL_EXPRESSIONS)[number];

export const akey = (a: AnimalDef, part: string) => `an_${a.id}_${part}`;

export function headSize(a: AnimalDef) {
  const r = a.look.head.r;
  const W = Math.ceil(r * 2 + 40);
  const H = Math.ceil(r * 2 + 50);
  return { W, H, cx: W / 2, cy: H - r - 8 };
}

export function tailSize(a: AnimalDef) {
  const t = a.look.tail.type;
  const len = t === 'plume' || t === 'ringed' || t === 'bushy' || t === 'horse' ? 36 : t === 'flat' || t === 'fin' ? 26 : 16;
  return { W: len + 10, H: 44, ox: len + 6, oy: 22 };
}

export function paintAnimals(scene: Phaser.Scene, animals: AnimalDef[]) {
  for (const a of animals) {
    paintBody(scene, a);
    paintLeg(scene, a);
    paintTail(scene, a);
    paintHead(scene, a);
    for (const e of ANIMAL_EXPRESSIONS) paintFace(scene, a, e);
  }
  canvasTex(scene, 'waterBubble', 80, 80, (ctx) => {
    ctx.fillStyle = radial(ctx, 40, 40, 38, [[0, 'rgba(160,210,220,0.18)'], [0.85, 'rgba(160,210,220,0.32)'], [1, 'rgba(220,240,245,0.75)']]);
    ellipse(ctx, 40, 40, 37, 37);
    ctx.fill();
    ctx.strokeStyle = 'rgba(244,250,250,0.8)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ellipse(ctx, 27, 22, 8, 4, -0.6);
    ctx.fill();
  });
  canvasTex(scene, 'heart', 16, 15, (ctx) => {
    ctx.fillStyle = '#e9928a';
    ctx.beginPath();
    ctx.moveTo(8, 14);
    ctx.bezierCurveTo(0, 8, 0, 2, 4.5, 2);
    ctx.bezierCurveTo(6.5, 2, 8, 4, 8, 5);
    ctx.bezierCurveTo(8, 4, 9.5, 2, 11.5, 2);
    ctx.bezierCurveTo(16, 2, 16, 8, 8, 14);
    ctx.fill();
  });
  canvasTex(scene, 'sparkle', 16, 16, (ctx) => {
    ctx.fillStyle = '#f2d48f';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const r = i % 2 ? 2 : 7.5;
      ctx.lineTo(8 + Math.cos(ang) * r, 8 + Math.sin(ang) * r);
    }
    ctx.fill();
  });
  canvasTex(scene, 'dirt', 8, 8, (ctx) => {
    ctx.fillStyle = '#7a5f45';
    ellipse(ctx, 4, 4, 3, 2.4);
    ctx.fill();
  });
}

function paintBody(scene: Phaser.Scene, a: AnimalDef) {
  const b = a.look.body;
  const W = b.w + 12, H = b.h + 14;
  canvasTex(scene, akey(a, 'body'), W, H, (ctx) => {
    const cx = W / 2, cy = H / 2;
    const rng = mulberry32(a.id.length * 97 + b.w);
    ctx.fillStyle = linear(ctx, 0, cy - b.h / 2, 0, cy + b.h / 2, [[0, b.color], [1, shade(b.color, -0.12)]]);
    ellipse(ctx, cx, cy, b.w / 2, b.h / 2);
    ctx.fill();
    // belly
    ctx.save();
    ellipse(ctx, cx, cy, b.w / 2, b.h / 2);
    ctx.clip();
    ctx.fillStyle = b.belly;
    ellipse(ctx, cx + b.w * 0.05, cy + b.h * 0.42, b.w * 0.38, b.h * 0.3);
    ctx.fill();
    switch (b.pattern) {
      case 'tabby':
        ctx.strokeStyle = b.patternColor!;
        ctx.lineWidth = 2.2;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.arc(cx + i * (b.w / 6), cy - b.h * 0.65, b.h * 0.55, Math.PI * 0.35, Math.PI * 0.65);
          ctx.stroke();
        }
        break;
      case 'patches':
        ctx.fillStyle = b.patternColor!;
        for (let i = 0; i < 4; i++) {
          ellipse(ctx, cx + range(rng, -b.w * 0.35, b.w * 0.35), cy + range(rng, -b.h * 0.35, b.h * 0.1), range(rng, 4, b.w * 0.16), range(rng, 3, b.h * 0.25), rng() * 3);
          ctx.fill();
        }
        break;
      case 'spots':
        ctx.fillStyle = b.patternColor!;
        for (let i = 0; i < 12; i++) {
          ellipse(ctx, cx + range(rng, -b.w * 0.38, b.w * 0.32), cy + range(rng, -b.h * 0.38, -b.h * 0.02), 1.3, 1.1);
          ctx.fill();
        }
        break;
      default:
        break;
    }
    ctx.restore();
    if (b.pattern === 'spines') {
      ctx.lineCap = 'round';
      for (let i = 0; i < 90; i++) {
        const ang = Math.PI + rng() * Math.PI;
        const rx = (b.w / 2) * (0.6 + rng() * 0.45);
        const ry = (b.h / 2) * (0.6 + rng() * 0.45);
        const x = cx - b.w * 0.06 + Math.cos(ang) * rx;
        const y = cy + Math.sin(ang) * ry;
        ctx.strokeStyle = rng() < 0.5 ? b.patternColor! : '#d8cbb6';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ang) * 4 - 1.5, y + Math.sin(ang) * 4);
        ctx.stroke();
      }
    }
    if (a.look.mane) {
      ctx.strokeStyle = a.look.mane;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const x = cx + b.w * 0.22 + i * 2.5;
        ctx.beginPath();
        ctx.moveTo(x, cy - b.h * 0.48 + i * 0.5);
        ctx.quadraticCurveTo(x - 4, cy - b.h * 0.3, x - 3, cy - b.h * 0.15);
        ctx.stroke();
      }
    }
    // soft fur highlight
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ellipse(ctx, cx - b.w * 0.1, cy - b.h * 0.25, b.w * 0.3, b.h * 0.15);
    ctx.fill();
  });
}

function paintLeg(scene: Phaser.Scene, a: AnimalDef) {
  const l = a.look.legs;
  canvasTex(scene, akey(a, 'leg'), l.w + 4, l.len + 6, (ctx) => {
    ctx.fillStyle = l.color;
    ctx.beginPath();
    ctx.roundRect(2, 0, l.w, l.len, Math.min(3, l.w / 2));
    ctx.fill();
    ctx.fillStyle = l.paw;
    ellipse(ctx, 2 + l.w / 2, l.len + 1, l.w / 2 + 1, Math.max(2, l.w * 0.35));
    ctx.fill();
  });
}

function paintTail(scene: Phaser.Scene, a: AnimalDef) {
  const t = a.look.tail;
  const { W, H, ox, oy } = tailSize(a);
  canvasTex(scene, akey(a, 'tail'), W, H, (ctx) => {
    ctx.lineCap = 'round';
    const tip = t.tip ?? t.color;
    const fluffy = (len: number, thick: number, lift: number, bands = 0) => {
      // a chain of overlapping puffs curving up-left from the base
      const n = 9;
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        const x = ox - k * len;
        const y = oy - Math.sin(k * Math.PI * 0.6) * lift;
        const r = thick * (1 - k * 0.35);
        ctx.fillStyle = bands && i % 3 === 2 ? tip : i === n && !bands ? tip : t.color;
        ellipse(ctx, x, y, r, r * 0.9);
        ctx.fill();
      }
    };
    switch (t.type) {
      case 'plume': fluffy(30, 6, 16); break;
      case 'ringed': fluffy(32, 6, 6, 1); break;
      case 'bushy': fluffy(28, 6, 4); break;
      case 'curl':
        ctx.strokeStyle = t.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(ox - 6, oy - 6, 5, Math.PI * 0.4, Math.PI * 2.1);
        ctx.stroke();
        break;
      case 'short':
        ctx.fillStyle = t.color;
        ellipse(ctx, ox - 3, oy - 1, 4.5, 4);
        ctx.fill();
        break;
      case 'pom':
        ctx.fillStyle = t.color;
        ellipse(ctx, ox - 3, oy - 2, 5.5, 5.5);
        ctx.fill();
        break;
      case 'flick':
        ctx.fillStyle = t.color;
        ctx.beginPath();
        ctx.moveTo(ox, oy + 2);
        ctx.lineTo(ox - 9, oy - 7);
        ctx.lineTo(ox - 2, oy - 2);
        ctx.fill();
        break;
      case 'tuft':
        ctx.strokeStyle = t.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.quadraticCurveTo(ox - 6, oy + 6, ox - 8, oy + 16);
        ctx.stroke();
        ctx.fillStyle = tip;
        ellipse(ctx, ox - 8, oy + 18, 2.6, 3.6);
        ctx.fill();
        break;
      case 'horse':
        ctx.strokeStyle = t.color;
        for (let i = 0; i < 7; i++) {
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(ox, oy - 2);
          ctx.quadraticCurveTo(ox - 14, oy - 4 + i, ox - 18 - i * 1.5, oy + 14 + i * 1.2);
          ctx.stroke();
        }
        break;
      case 'flat':
        ctx.fillStyle = t.color;
        ctx.beginPath();
        ctx.moveTo(ox, oy - 5);
        ctx.quadraticCurveTo(ox - 14, oy - 3, ox - 24, oy + 2);
        ctx.quadraticCurveTo(ox - 14, oy + 4, ox, oy + 5);
        ctx.fill();
        break;
      case 'fin':
        ctx.fillStyle = tip;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.moveTo(ox, oy - 8);
        ctx.quadraticCurveTo(ox - 14, oy - 10, ox - 24, oy);
        ctx.quadraticCurveTo(ox - 14, oy + 10, ox, oy + 8);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = t.color;
        ctx.beginPath();
        ctx.moveTo(ox, oy - 4);
        ctx.quadraticCurveTo(ox - 14, oy - 2, ox - 23, oy);
        ctx.quadraticCurveTo(ox - 14, oy + 3, ox, oy + 4);
        ctx.fill();
        break;
      case 'none':
        break;
    }
  });
}

function paintEars(ctx: CanvasRenderingContext2D, a: AnimalDef, cx: number, cy: number, r: number) {
  const e = a.look.ears;
  const tri = (sx: number, len: number, wide: number, tilt: number, col: string) => {
    ctx.save();
    ctx.translate(cx + sx * r * 0.62, cy - r * 0.62);
    ctx.rotate(sx * tilt);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-wide, 2);
    ctx.quadraticCurveTo(-wide * 0.3, -len * 0.7, 0, -len);
    ctx.quadraticCurveTo(wide * 0.3, -len * 0.7, wide, 2);
    ctx.fill();
    ctx.restore();
  };
  for (const sx of [-1, 1]) {
    switch (e.type) {
      case 'pointy':
        tri(sx, r * 0.85, r * 0.42, 0.25, e.color);
        tri(sx, r * 0.55, r * 0.24, 0.25, e.inner);
        break;
      case 'tufted':
        tri(sx, r * 0.95, r * 0.42, 0.22, e.color);
        tri(sx, r * 0.6, r * 0.24, 0.22, e.inner);
        ctx.save();
        ctx.translate(cx + sx * r * 0.62, cy - r * 0.62);
        ctx.rotate(sx * 0.22);
        ctx.strokeStyle = '#3c2e24';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.92);
        ctx.lineTo(sx * 1.5, -r * 1.25);
        ctx.stroke();
        ctx.restore();
        break;
      case 'huge':
        tri(sx, r * 1.75, r * 0.7, 0.42, e.color);
        tri(sx, r * 1.3, r * 0.42, 0.42, e.inner);
        break;
      case 'round':
        ctx.fillStyle = e.color;
        ellipse(ctx, cx + sx * r * 0.72, cy - r * 0.72, r * 0.38, r * 0.38);
        ctx.fill();
        ctx.fillStyle = e.inner;
        ellipse(ctx, cx + sx * r * 0.72, cy - r * 0.7, r * 0.2, r * 0.2);
        ctx.fill();
        break;
      case 'tiny':
        ctx.fillStyle = e.color;
        ellipse(ctx, cx + sx * r * 0.7, cy - r * 0.62, r * 0.22, r * 0.2);
        ctx.fill();
        break;
      case 'long':
        ctx.save();
        ctx.translate(cx + sx * r * 0.38, cy - r * 0.8);
        ctx.rotate(sx * (a.species === 'fawn' ? 0.95 : 0.18));
        ctx.fillStyle = e.color;
        ellipse(ctx, 0, -r * 0.8, r * 0.32, r * 0.95);
        ctx.fill();
        ctx.fillStyle = e.inner;
        ellipse(ctx, 0, -r * 0.75, r * 0.16, r * 0.7);
        ctx.fill();
        ctx.restore();
        break;
      case 'floppy':
        ctx.save();
        ctx.translate(cx + sx * r * 0.82, cy - r * 0.45);
        ctx.rotate(sx * -0.35);
        ctx.fillStyle = e.color;
        ellipse(ctx, 0, r * 0.45, r * 0.32, r * 0.62);
        ctx.fill();
        ctx.restore();
        break;
      case 'small':
      case 'goat':
        ctx.save();
        ctx.translate(cx + sx * r * 0.92, cy - r * 0.35);
        ctx.rotate(sx * (e.type === 'goat' ? 0.55 : 0.2));
        ctx.fillStyle = e.color;
        ellipse(ctx, sx * r * 0.25, 0, r * 0.42, r * 0.2);
        ctx.fill();
        ctx.fillStyle = e.inner;
        ellipse(ctx, sx * r * 0.25, 0, r * 0.25, r * 0.1);
        ctx.fill();
        ctx.restore();
        break;
      case 'gills':
        ctx.strokeStyle = e.color;
        ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const ang = -0.6 + i * 0.55;
          const bx = cx + sx * r * 0.85;
          const by = cy - r * 0.15 + i * 2;
          const ex = bx + sx * Math.cos(ang) * r * 0.9;
          const ey = by + Math.sin(ang) * r * 0.9 - r * 0.2;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.lineWidth = 1;
          ctx.strokeStyle = e.inner;
          for (let k = 1; k < 4; k++) {
            const px = bx + (ex - bx) * (k / 4), py = by + (ey - by) * (k / 4);
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px + sx * 1.5, py - 2.5);
            ctx.stroke();
          }
          ctx.strokeStyle = e.color;
        }
        break;
    }
  }
}

function paintHead(scene: Phaser.Scene, a: AnimalDef) {
  const h = a.look.head;
  const { W, H, cx, cy } = headSize(a);
  const r = h.r;
  canvasTex(scene, akey(a, 'head'), W, H, (ctx) => {
    paintEars(ctx, a, cx, cy, r);
    // head shape: soft, slightly wider cheeks
    ctx.fillStyle = radial(ctx, cx - r * 0.3, cy - r * 0.35, r * 1.4, [[0, shade(h.color, 0.08)], [0.7, h.color], [1, shade(h.color, -0.1)]]);
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.bezierCurveTo(cx + r * 0.85, cy - r, cx + r * 1.08, cy - r * 0.2, cx + r, cy + r * 0.3);
    ctx.bezierCurveTo(cx + r * 0.9, cy + r * 0.85, cx + r * 0.4, cy + r, cx, cy + r);
    ctx.bezierCurveTo(cx - r * 0.4, cy + r, cx - r * 0.9, cy + r * 0.85, cx - r, cy + r * 0.3);
    ctx.bezierCurveTo(cx - r * 1.08, cy - r * 0.2, cx - r * 0.85, cy - r, cx, cy - r);
    ctx.fill();
    if (h.mask === 'redPanda') {
      ctx.fillStyle = '#faf6ec';
      ellipse(ctx, cx - r * 0.5, cy + r * 0.3, r * 0.35, r * 0.3);
      ctx.fill();
      ellipse(ctx, cx + r * 0.5, cy + r * 0.3, r * 0.35, r * 0.3);
      ctx.fill();
      ellipse(ctx, cx - r * 0.38, cy - r * 0.42, r * 0.16, r * 0.1);
      ctx.fill();
      ellipse(ctx, cx + r * 0.38, cy - r * 0.42, r * 0.16, r * 0.1);
      ctx.fill();
      ctx.fillStyle = '#7a3a20';
      ctx.fillRect(cx - r * 0.5, cy + r * 0.05, r * 0.08, r * 0.45);
      ctx.fillRect(cx + r * 0.42, cy + r * 0.05, r * 0.08, r * 0.45);
    }
    if (h.mask === 'otter') {
      ctx.fillStyle = h.muzzle!;
      ellipse(ctx, cx, cy + r * 0.38, r * 0.78, r * 0.55);
      ctx.fill();
    }
    if (a.look.body.pattern === 'blaze') {
      ctx.fillStyle = '#faf6ec';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.12, cy - r * 0.85);
      ctx.lineTo(cx + r * 0.12, cy - r * 0.85);
      ctx.lineTo(cx + r * 0.18, cy + r * 0.4);
      ctx.lineTo(cx - r * 0.18, cy + r * 0.4);
      ctx.fill();
    }
    if (a.look.body.pattern === 'patches' && a.species !== 'babyGoat') {
      ctx.fillStyle = a.look.body.patternColor!;
      ellipse(ctx, cx + r * 0.5, cy - r * 0.35, r * 0.38, r * 0.45, 0.4);
      ctx.fill();
    }
    if (a.look.body.pattern === 'spines') {
      ctx.strokeStyle = a.look.body.patternColor!;
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 16; i++) {
        const ang = Math.PI * (1.08 + (i / 15) * 0.84);
        const x = cx + Math.cos(ang) * r * 0.95;
        const y = cy + Math.sin(ang) * r * 0.95 - 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ang) * 4, y + Math.sin(ang) * 4);
        ctx.stroke();
      }
    }
    if (h.muzzle && h.mask !== 'otter') {
      ctx.fillStyle = h.muzzle;
      const my = cy + r * (h.longMuzzle ? 0.42 : 0.36);
      ellipse(ctx, cx, my, r * (h.longMuzzle ? 0.5 : 0.55), r * (h.longMuzzle ? 0.44 : 0.36));
      ctx.fill();
    }
    if (a.look.horns) {
      ctx.fillStyle = '#d8cbb6';
      ellipse(ctx, cx - r * 0.35, cy - r * 0.92, r * 0.16, r * 0.24, -0.3);
      ctx.fill();
      ellipse(ctx, cx + r * 0.35, cy - r * 0.92, r * 0.16, r * 0.24, 0.3);
      ctx.fill();
    }
    if (a.look.mane) {
      ctx.fillStyle = a.look.mane;
      ellipse(ctx, cx, cy - r * 0.95, r * 0.3, r * 0.22);
      ctx.fill();
    }
    // nose
    ctx.fillStyle = a.look.nose;
    const ny = cy + r * (h.longMuzzle ? 0.3 : 0.22);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.13, ny - r * 0.04);
    ctx.quadraticCurveTo(cx, ny - r * 0.12, cx + r * 0.13, ny - r * 0.04);
    ctx.quadraticCurveTo(cx, ny + r * 0.14, cx - r * 0.13, ny - r * 0.04);
    ctx.fill();
  });
}

function paintFace(scene: Phaser.Scene, a: AnimalDef, e: AnimalExpression) {
  const { W, H, cx, cy } = headSize(a);
  const r = a.look.head.r;
  const eyeCol = a.look.eye ?? '#1d1714';
  const catMouth = ['maineCoon', 'fennec', 'redPanda', 'bunny', 'hedgehog', 'otter'].includes(a.species);
  const dog = ['goldenRetriever', 'puppy', 'bearCub'].includes(a.species);
  canvasTex(scene, akey(a, `face_${e}`), W, H, (ctx) => {
    const ex = r * 0.42;
    const ey = cy - r * 0.08;
    const er = Math.max(1.6, r * 0.17);
    ctx.lineCap = 'round';
    const open = (scale = 1) => {
      for (const sx of [-1, 1]) {
        ctx.fillStyle = eyeCol;
        ellipse(ctx, cx + sx * ex, ey, er * scale, er * 1.12 * scale);
        ctx.fill();
        if (eyeCol !== '#1d1714' && eyeCol !== '#2a211c') {
          ctx.fillStyle = '#1d1714';
          ellipse(ctx, cx + sx * ex, ey, er * 0.55 * scale, er * 0.9 * scale);
          ctx.fill();
        }
        ctx.fillStyle = '#ffffff';
        ellipse(ctx, cx + sx * ex + er * 0.35, ey - er * 0.4, er * 0.36 * scale, er * 0.36 * scale);
        ctx.fill();
        ellipse(ctx, cx + sx * ex - er * 0.3, ey + er * 0.45, er * 0.16, er * 0.16);
        ctx.fill();
      }
    };
    const arcs = (up = true) => {
      ctx.strokeStyle = '#1d1714';
      ctx.lineWidth = Math.max(1.1, r * 0.09);
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        if (up) ctx.arc(cx + sx * ex, ey + er * 0.6, er, Math.PI * 1.15, Math.PI * 1.85);
        else ctx.arc(cx + sx * ex, ey - er * 0.3, er, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
    };
    const blush = (al: number) => {
      ctx.fillStyle = `rgba(233,146,138,${al})`;
      for (const sx of [-1, 1]) {
        ellipse(ctx, cx + sx * r * 0.62, cy + r * 0.28, r * 0.2, r * 0.12);
        ctx.fill();
      }
    };
    const mouth = (happy: boolean) => {
      const my = cy + r * (a.look.head.longMuzzle ? 0.46 : 0.38);
      ctx.strokeStyle = shade(a.look.nose, -0.2);
      ctx.lineWidth = Math.max(0.9, r * 0.07);
      ctx.beginPath();
      if (catMouth || a.species === 'axolotl') {
        const w = r * 0.16;
        ctx.moveTo(cx - w * 2, my - w * 0.2);
        ctx.quadraticCurveTo(cx - w, my + w * (happy ? 1.4 : 0.9), cx, my - w * 0.1);
        ctx.quadraticCurveTo(cx + w, my + w * (happy ? 1.4 : 0.9), cx + w * 2, my - w * 0.2);
        if (a.species === 'axolotl') {
          ctx.moveTo(cx - r * 0.5, my - r * 0.05);
          ctx.quadraticCurveTo(cx, my + r * 0.25, cx + r * 0.5, my - r * 0.05);
        }
      } else {
        ctx.moveTo(cx - r * 0.18, my);
        ctx.quadraticCurveTo(cx, my + r * (happy ? 0.22 : 0.1), cx + r * 0.18, my);
      }
      ctx.stroke();
      if (happy && dog) {
        ctx.fillStyle = '#e9928a';
        ellipse(ctx, cx, my + r * 0.16, r * 0.11, r * 0.14);
        ctx.fill();
      }
    };
    switch (e) {
      case 'neutral': open(); mouth(false); blush(0.18); break;
      case 'happy': arcs(); mouth(true); blush(0.3); break;
      case 'blink': arcs(false); mouth(false); blush(0.18); break;
      case 'love': arcs(); mouth(true); blush(0.7); break;
      case 'curious': open(1.18); mouth(false); blush(0.2); break;
    }
  });
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + (amt > 0 ? (255 - c) * amt : c * amt))));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
