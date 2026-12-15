import Phaser from 'phaser';
import { canvasTex, ellipse, linear, radial } from './canvasTex';
import { C } from './palette';
import { mulberry32, range, type Rng } from '../core/rng';

/** Every prop texture the outdoor world uses. Origins are bottom-centre unless noted. */
export const PROP_SIZE: Record<string, { w: number; h: number }> = {};

function reg(key: string, w: number, h: number) {
  PROP_SIZE[key] = { w, h };
  return key;
}

/** One lily trumpet viewed at 3/4, opening towards `ang` (0 = up). */
function lilyBloom(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, ang: number, petal = '#fbf8f0', throat = '#d9e6c2') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(s, s);
  // back petals
  const petalPath = (rot: number, len: number, wid: number, col: string) => {
    ctx.save();
    ctx.rotate(rot);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-wid, -len * 0.35, -wid * 0.9, -len * 0.85, 0, -len);
    ctx.bezierCurveTo(wid * 0.9, -len * 0.85, wid, -len * 0.35, 0, 0);
    ctx.fill();
    // midrib
    ctx.strokeStyle = 'rgba(190,205,170,0.7)';
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.quadraticCurveTo(wid * 0.15, -len * 0.5, 0, -len * 0.92);
    ctx.stroke();
    ctx.restore();
  };
  const back = '#ece6d6';
  petalPath(-1.05, 10, 3.4, back);
  petalPath(1.05, 10, 3.4, back);
  petalPath(0, 11, 3.6, back);
  // throat glow
  ctx.fillStyle = radial(ctx, 0, -2, 5, [[0, throat], [1, 'rgba(255,255,255,0)']]);
  ellipse(ctx, 0, -2.5, 4, 4);
  ctx.fill();
  // front petals curl outward
  petalPath(-0.6, 11.5, 3.5, petal);
  petalPath(0.6, 11.5, 3.5, petal);
  petalPath(-1.6, 9, 3, petal);
  petalPath(1.6, 9, 3, petal);
  // stamens
  ctx.strokeStyle = '#c9d39a';
  ctx.lineWidth = 0.45;
  for (const a of [-0.35, -0.12, 0.12, 0.35]) {
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(Math.sin(a) * 9, -Math.cos(a) * 9);
    ctx.stroke();
    ctx.fillStyle = '#c9822f';
    ellipse(ctx, Math.sin(a) * 9, -Math.cos(a) * 9, 0.9, 0.6, a);
    ctx.fill();
  }
  ctx.restore();
}

function leaf(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, ang: number, col: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-2.6, -len * 0.5, 0.4, -len);
  ctx.quadraticCurveTo(2.6, -len * 0.5, 0, 0);
  ctx.fill();
  ctx.restore();
}

function stem(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, bend: number) {
  ctx.strokeStyle = '#557a45';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2, x1, y1);
  ctx.stroke();
}

export function paintNature(scene: Phaser.Scene) {
  // --- lilies: 5 variants ---
  for (let v = 0; v < 5; v++) {
    const w = 40, h = 64;
    canvasTex(scene, reg(`lily${v}`, w, h), w, h, (ctx) => {
      const rng = mulberry32(100 + v);
      const bx = w / 2, by = h - 1;
      // leaves
      for (let i = 0; i < 6; i++) {
        const col = i % 2 ? C.moss : '#6e9156';
        leaf(ctx, bx + range(rng, -3, 3), by, range(rng, 16, 26), range(rng, -0.9, 0.9), col);
      }
      const blooms = v === 0 ? 1 : v === 1 ? 2 : v === 2 ? 1 : v === 3 ? 3 : 2;
      for (let b = 0; b < blooms; b++) {
        const tx = bx + range(rng, -10, 10);
        const ty = range(rng, 14, 26) + b * 4;
        stem(ctx, bx, by, tx, ty + 4, range(rng, -5, 5));
        leaf(ctx, (bx + tx) / 2, (by + ty) / 2 + 6, 9, range(rng, -1.2, 1.2), '#6e9156');
        lilyBloom(ctx, tx, ty + 4, range(rng, 0.85, 1.05), (tx - bx) * 0.03 + range(rng, -0.35, 0.35));
      }
      if (v === 2 || v === 4) {
        // a closed bud
        const tx = bx + range(rng, -8, 8), ty = 12;
        stem(ctx, bx, by, tx, ty + 8, 3);
        ctx.fillStyle = '#e3e8cf';
        ellipse(ctx, tx, ty + 3, 2.2, 6, 0.15);
        ctx.fill();
      }
    });
  }

  // --- grass tufts ---
  for (let v = 0; v < 3; v++) {
    const w = 30, h = 26;
    canvasTex(scene, reg(`grass${v}`, w, h), w, h, (ctx) => {
      const rng = mulberry32(300 + v);
      for (let i = 0; i < 14; i++) {
        const col = [C.meadow, C.moss, C.meadowLight, '#6f8f55'][i % 4];
        leaf(ctx, w / 2 + range(rng, -6, 6), h, range(rng, 10, 24), range(rng, -0.7, 0.7), col);
      }
    });
  }

  // --- trees: painted canopies with swirling strokes ---
  for (let v = 0; v < 3; v++) {
    const w = 190, h = 250;
    canvasTex(scene, reg(`tree${v}`, w, h), w, h, (ctx) => {
      const rng = mulberry32(500 + v);
      const cx = w / 2;
      // trunk
      ctx.fillStyle = linear(ctx, cx - 10, 0, cx + 10, 0, [[0, C.bark], [1, C.barkDark]]);
      ctx.beginPath();
      ctx.moveTo(cx - 12, h);
      ctx.quadraticCurveTo(cx - 6, h - 60, cx - 7, h - 110);
      ctx.lineTo(cx + 7, h - 110);
      ctx.quadraticCurveTo(cx + 6, h - 60, cx + 13, h);
      ctx.fill();
      ctx.strokeStyle = C.barkDark;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx - 3, h - 90);
      ctx.quadraticCurveTo(cx - 30, h - 120, cx - 44, h - 150);
      ctx.moveTo(cx + 3, h - 100);
      ctx.quadraticCurveTo(cx + 26, h - 130, cx + 40, h - 160);
      ctx.stroke();
      // canopy blobs
      const greens = v === 1 ? [C.blueGreenDeep, C.blueGreen, '#5c7f74', '#87a39b'] : [C.forest, C.moss, '#4e6e45', '#7e9d6a'];
      for (let i = 0; i < 26; i++) {
        const a = rng() * Math.PI * 2;
        const r = Math.sqrt(rng()) * 62;
        const x = cx + Math.cos(a) * r * 1.1;
        const y = 92 + Math.sin(a) * r * 0.8;
        const rr = range(rng, 22, 38);
        ctx.fillStyle = radial(ctx, x - rr * 0.3, y - rr * 0.35, rr * 1.2, [[0, greens[3]], [0.5, greens[1]], [1, greens[0]]]);
        ellipse(ctx, x, y, rr, rr * 0.86);
        ctx.fill();
      }
      // Van Gogh–like swirling brush strokes
      ctx.lineCap = 'round';
      for (let i = 0; i < 70; i++) {
        const a = rng() * Math.PI * 2;
        const r = Math.sqrt(rng()) * 70;
        const x = cx + Math.cos(a) * r * 1.1;
        const y = 92 + Math.sin(a) * r * 0.78;
        ctx.strokeStyle = rng() < 0.5 ? 'rgba(195,212,189,0.45)' : 'rgba(31,51,38,0.35)';
        ctx.lineWidth = range(rng, 1.4, 2.6);
        ctx.beginPath();
        ctx.arc(x, y, range(rng, 5, 11), a, a + range(rng, 1.2, 2.4));
        ctx.stroke();
      }
      // sun-kissed edge
      ctx.fillStyle = 'rgba(242,212,143,0.16)';
      ellipse(ctx, cx - 25, 60, 50, 36);
      ctx.fill();
    });
  }

  // --- small rocks ---
  for (let v = 0; v < 2; v++) {
    const w = 46, h = 28;
    canvasTex(scene, reg(`rock${v}`, w, h), w, h, (ctx) => {
      ctx.fillStyle = linear(ctx, 0, 0, 0, h, [[0, '#b8bdb0'], [1, '#7d8579']]);
      ctx.beginPath();
      ctx.moveTo(4, h - 2);
      ctx.quadraticCurveTo(2, 8 + v * 3, 18, 5);
      ctx.quadraticCurveTo(38, 1, 43, h - 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(95,125,79,0.55)';
      ellipse(ctx, 16, 9, 8, 3);
      ctx.fill();
    });
  }

  // --- the strange standing stone (first unexplained symbol) ---
  canvasTex(scene, reg('symbolStone', 48, 76), 48, 76, (ctx) => {
    ctx.fillStyle = linear(ctx, 0, 0, 48, 0, [[0, '#c9ccc0'], [1, '#8b9287']]);
    ctx.beginPath();
    ctx.moveTo(8, 75);
    ctx.quadraticCurveTo(4, 20, 24, 6);
    ctx.quadraticCurveTo(44, 20, 40, 75);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(95,125,79,0.6)';
    ellipse(ctx, 13, 66, 8, 6);
    ctx.fill();
    // the symbol: two small stars joined by a thread, inside a circle
    ctx.strokeStyle = 'rgba(232,184,96,0.95)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(24, 38, 10, 0, Math.PI * 2);
    ctx.stroke();
    const star = (x: number, y: number, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        const rr = i % 2 ? r * 0.4 : r;
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(242,212,143,0.95)';
      ctx.fill();
    };
    star(19, 35, 3.2);
    star(29, 41, 3.2);
    ctx.beginPath();
    ctx.moveTo(19, 35);
    ctx.quadraticCurveTo(26, 33, 29, 41);
    ctx.stroke();
  });

  // --- lily pad ---
  canvasTex(scene, reg('lilypad', 34, 20), 34, 20, (ctx) => {
    ctx.fillStyle = '#5f8a5a';
    ctx.beginPath();
    ctx.ellipse(17, 10, 15, 8, 0, 0.25, Math.PI * 2 - 0.05);
    ctx.lineTo(17, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(195,212,189,0.5)';
    ctx.lineWidth = 0.6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(17, 10);
      const a = 0.6 + i * 0.9;
      ctx.lineTo(17 + Math.cos(a) * 13, 10 + Math.sin(a) * 7);
      ctx.stroke();
    }
  });

  // --- particles & overlays ---
  canvasTex(scene, 'petal', 8, 6, (ctx) => {
    ctx.fillStyle = '#fbf8f0';
    ellipse(ctx, 4, 3, 3.6, 1.7, 0.3);
    ctx.fill();
  });
  canvasTex(scene, 'mote', 8, 8, (ctx) => {
    ctx.fillStyle = radial(ctx, 4, 4, 4, [[0, 'rgba(255,244,214,1)'], [1, 'rgba(255,244,214,0)']]);
    ctx.fillRect(0, 0, 8, 8);
  });
  canvasTex(scene, 'firefly', 16, 16, (ctx) => {
    ctx.fillStyle = radial(ctx, 8, 8, 8, [[0, 'rgba(255,248,190,1)'], [0.25, 'rgba(242,220,120,0.8)'], [1, 'rgba(242,212,143,0)']]);
    ctx.fillRect(0, 0, 16, 16);
  });
  canvasTex(scene, 'softGlow', 64, 64, (ctx) => {
    ctx.fillStyle = radial(ctx, 32, 32, 32, [[0, 'rgba(255,255,255,0.9)'], [1, 'rgba(255,255,255,0)']]);
    ctx.fillRect(0, 0, 64, 64);
  });
  canvasTex(scene, 'lightShaft', 80, 400, (ctx) => {
    ctx.fillStyle = linear(ctx, 0, 0, 80, 0, [[0, 'rgba(255,230,170,0)'], [0.5, 'rgba(255,230,170,0.55)'], [1, 'rgba(255,230,170,0)']]);
    ctx.fillRect(0, 0, 80, 400);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = linear(ctx, 0, 0, 0, 400, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
    ctx.fillRect(0, 0, 80, 400);
  });
  canvasTex(scene, 'vignette', 256, 256, (ctx) => {
    ctx.fillStyle = radial(ctx, 128, 128, 182, [[0.55, 'rgba(15,26,20,0)'], [1, 'rgba(15,26,20,0.55)']]);
    ctx.fillRect(0, 0, 256, 256);
  });
}

/** A painted, brush-stroked ground for a whole region (drawn once per region visit). */
export interface GroundSpec {
  key: string;
  width: number;
  height: number;
  seed: number;
  base: [string, string]; // top, bottom
  strokes: string[];
  paths: { points: [number, number][]; width: number }[];
  water: { x: number; y: number; rx: number; ry: number }[];
  rivers?: { points: [number, number][]; width: number }[];
  horizon: number; // y where the walkable ground begins
}

function strokeSmooth(ctx: CanvasRenderingContext2D, pts: [number, number][]) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  ctx.stroke();
}

function flowAngle(x: number, y: number) {
  return Math.sin(x * 0.0021) * 1.1 + Math.cos(y * 0.0034 + x * 0.0009) * 0.9;
}

export function paintGround(scene: Phaser.Scene, g: GroundSpec) {
  if (scene.textures.exists(g.key)) return g.key;
  const tex = scene.textures.createCanvas(g.key, g.width, g.height);
  if (!tex) return g.key;
  const ctx = tex.getContext();
  const rng: Rng = mulberry32(g.seed);
  ctx.fillStyle = linear(ctx, 0, g.horizon, 0, g.height, [[0, g.base[0]], [1, g.base[1]]]);
  ctx.fillRect(0, g.horizon, g.width, g.height - g.horizon);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, g.horizon, g.width, g.height - g.horizon);
  ctx.clip();

  // big soft light patches
  for (let i = 0; i < 40; i++) {
    const x = rng() * g.width, y = g.horizon + rng() * (g.height - g.horizon);
    const r = range(rng, 120, 320);
    ctx.fillStyle = radial(ctx, x, y, r, [[0, rng() < 0.5 ? 'rgba(195,212,150,0.25)' : 'rgba(47,74,52,0.18)'], [1, 'rgba(0,0,0,0)']]);
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // directional brush strokes following a gentle flow field
  ctx.lineCap = 'round';
  const n = Math.floor((g.width * (g.height - g.horizon)) / 260);
  for (let i = 0; i < n; i++) {
    const x = rng() * g.width, y = g.horizon + rng() * (g.height - g.horizon);
    const a = flowAngle(x, y);
    const len = range(rng, 6, 16);
    ctx.strokeStyle = g.strokes[Math.floor(rng() * g.strokes.length)];
    ctx.globalAlpha = range(rng, 0.25, 0.6);
    ctx.lineWidth = range(rng, 1.5, 3.2);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + 2, y + Math.sin(a) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // tiny wildflowers baked in
  const wild = ['#f4efe1', '#e9d7a5', '#c9d6e3', '#e8c0b8'];
  for (let i = 0; i < n / 14; i++) {
    const x = rng() * g.width, y = g.horizon + rng() * (g.height - g.horizon);
    ctx.fillStyle = wild[Math.floor(rng() * wild.length)];
    ellipse(ctx, x, y, 1.3, 1.1);
    ctx.fill();
  }

  // footpaths: soft dusty trails
  for (const p of g.paths) {
    for (const [w, col] of [
      [p.width + 14, 'rgba(160,150,110,0.25)'],
      [p.width, 'rgba(222,208,170,0.85)'],
      [p.width * 0.55, 'rgba(236,226,196,0.6)'],
    ] as [number, string][]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      const pts = p.points;
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
      ctx.stroke();
    }
    // pebbles along the path
    for (let i = 0; i < p.points.length * 30; i++) {
      const k = Math.floor(rng() * (p.points.length - 1));
      const t = rng();
      const x = p.points[k][0] + (p.points[k + 1][0] - p.points[k][0]) * t + range(rng, -p.width / 2, p.width / 2);
      const y = p.points[k][1] + (p.points[k + 1][1] - p.points[k][1]) * t + range(rng, -p.width / 2, p.width / 2);
      ctx.fillStyle = rng() < 0.5 ? 'rgba(140,130,105,0.5)' : 'rgba(250,246,236,0.5)';
      ellipse(ctx, x, y, range(rng, 1, 2.2), range(rng, 0.8, 1.6));
      ctx.fill();
    }
  }

  // rivers: muddy bank, water, ripples
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const rv of g.rivers ?? []) {
    ctx.strokeStyle = 'rgba(95,90,60,0.35)';
    ctx.lineWidth = rv.width + 34;
    strokeSmooth(ctx, rv.points);
    ctx.strokeStyle = '#5d7d6f';
    ctx.lineWidth = rv.width + 8;
    strokeSmooth(ctx, rv.points);
    ctx.strokeStyle = C.water;
    ctx.lineWidth = rv.width - 6;
    strokeSmooth(ctx, rv.points);
    ctx.strokeStyle = '#9dbfbb';
    ctx.lineWidth = rv.width * 0.35;
    ctx.globalAlpha = 0.5;
    strokeSmooth(ctx, rv.points);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(244,239,225,0.4)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < rv.points.length * 18; i++) {
      const k = Math.floor(rng() * (rv.points.length - 1));
      const t = rng();
      const x = rv.points[k][0] + (rv.points[k + 1][0] - rv.points[k][0]) * t + range(rng, -rv.width * 0.3, rv.width * 0.3);
      const y = rv.points[k][1] + (rv.points[k + 1][1] - rv.points[k][1]) * t;
      ctx.beginPath();
      ctx.moveTo(x - 7, y);
      ctx.quadraticCurveTo(x, y + 2, x + 7, y);
      ctx.stroke();
    }
  }

  // water bodies
  for (const wt of g.water) {
    ctx.fillStyle = 'rgba(70,99,95,0.45)';
    ellipse(ctx, wt.x, wt.y + 6, wt.rx + 16, wt.ry + 12);
    ctx.fill();
    ctx.fillStyle = linear(ctx, 0, wt.y - wt.ry, 0, wt.y + wt.ry, [[0, '#9dbfbb'], [0.5, C.water], [1, C.blueGreenDeep]]);
    ellipse(ctx, wt.x, wt.y, wt.rx, wt.ry);
    ctx.fill();
    ctx.strokeStyle = 'rgba(244,239,225,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const x = wt.x + range(rng, -wt.rx * 0.75, wt.rx * 0.75);
      const y = wt.y + range(rng, -wt.ry * 0.7, wt.ry * 0.7);
      ctx.beginPath();
      ctx.moveTo(x - 10, y);
      ctx.quadraticCurveTo(x, y - 2, x + 10, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(31,51,38,0.35)';
    ctx.lineWidth = 3;
    ellipse(ctx, wt.x, wt.y, wt.rx, wt.ry);
    ctx.stroke();
  }
  ctx.restore();
  tex.refresh();
  return g.key;
}

/** Distant landscape band painted above the horizon. */
export function paintBackdrop(
  scene: Phaser.Scene, key: string, width: number, height: number, seed: number,
  style: 'mountains' | 'forest' | 'cliffs' = 'mountains', fallsX = 0,
) {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, width, height);
  if (!tex) return key;
  const ctx = tex.getContext();
  const rng = mulberry32(seed);
  if (style === 'forest') {
    // three layers of tree silhouettes fading into green haze
    const layers: [number, string, number][] = [[0.35, '#6f8f7c', 26], [0.6, '#46635f', 32], [0.85, '#2f4a34', 40]];
    for (const [yf, col, size] of layers) {
      ctx.fillStyle = col;
      for (let x = -20; x < width + 20; x += size * 0.55) {
        const h = size * (1.6 + rng() * 1.4);
        const by = height * yf + rng() * 14;
        ctx.beginPath();
        ctx.moveTo(x - size * 0.5, by + 30);
        ctx.lineTo(x, by - h);
        ctx.lineTo(x + size * 0.5, by + 30);
        ctx.fill();
      }
      ctx.fillRect(0, height * yf + 20, width, height);
    }
    ctx.fillStyle = linear(ctx, 0, 0, 0, height, [[0, 'rgba(195,212,189,0)'], [0.5, 'rgba(195,212,189,0.18)'], [1, 'rgba(31,51,38,0)']]);
    ctx.fillRect(0, 0, width, height);
    tex.refresh();
    return key;
  }
  if (style === 'cliffs') {
    // a grey-green cliff wall with a notch where the waterfall pours through
    ctx.fillStyle = linear(ctx, 0, height * 0.15, 0, height, [[0, '#8f9a8e'], [1, '#5d6b5f']]);
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 10) {
      const notch = Math.abs(x - fallsX) < 90 ? 40 : 0;
      ctx.lineTo(x, height * 0.2 + Math.sin(x * 0.006) * 30 + rng() * 10 + notch);
    }
    ctx.lineTo(width, height);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,50,42,0.3)';
    ctx.lineWidth = 2;
    for (let i = 0; i < width / 18; i++) {
      const x = rng() * width, y = height * 0.3 + rng() * height * 0.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + range(rng, -6, 6), y + range(rng, 14, 40));
      ctx.stroke();
    }
    for (let i = 0; i < width / 6; i++) {
      ctx.fillStyle = rng() < 0.5 ? 'rgba(95,125,79,0.75)' : 'rgba(46,74,52,0.7)';
      ellipse(ctx, rng() * width, height * 0.25 + rng() * height * 0.75, range(rng, 4, 14), range(rng, 3, 8));
      ctx.fill();
    }
    tex.refresh();
    return key;
  }
  const ridge = (baseY: number, amp: number, col: string, freq: number, haze: string) => {
    ctx.fillStyle = linear(ctx, 0, baseY - amp, 0, height, [[0, col], [1, haze]]);
    ctx.beginPath();
    ctx.moveTo(0, height);
    const ph = rng() * 10;
    for (let x = 0; x <= width; x += 8) {
      const y = baseY - amp * (0.55 + 0.3 * Math.sin(x * freq + ph) + 0.15 * Math.sin(x * freq * 3.1 + ph * 2));
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.fill();
  };
  ridge(height * 0.55, 170, '#9db4bd', 0.0021, '#c9d6d0'); // far mountains
  // snow-light on peaks
  ridge(height * 0.66, 110, '#7f9e9e', 0.0037, '#b7c9bf');
  ridge(height * 0.8, 70, '#6f8f7c', 0.0052, '#9cb59a');
  // far tree line
  for (let x = 0; x < width; x += 9) {
    const y = height * 0.86 + Math.sin(x * 0.01) * 6;
    ctx.fillStyle = rng() < 0.5 ? '#4e6e55' : '#5c7d62';
    ellipse(ctx, x, y, range(rng, 7, 12), range(rng, 10, 20));
    ctx.fill();
  }
  // near meadow rising into the backdrop, with distant lily specks
  ctx.fillStyle = linear(ctx, 0, height * 0.88, 0, height, [[0, '#8fae78'], [1, '#86a36b']]);
  ctx.fillRect(0, height * 0.9, width, height * 0.1);
  for (let i = 0; i < width / 3; i++) {
    ctx.fillStyle = 'rgba(250,246,236,0.8)';
    ellipse(ctx, rng() * width, height * 0.9 + rng() * height * 0.1, 1.2, 0.8);
    ctx.fill();
  }
  // atmospheric haze
  ctx.fillStyle = linear(ctx, 0, 0, 0, height, [[0, 'rgba(244,239,225,0)'], [0.7, 'rgba(244,239,225,0.22)'], [1, 'rgba(244,239,225,0)']]);
  ctx.fillRect(0, 0, width, height);
  tex.refresh();
  return key;
}
