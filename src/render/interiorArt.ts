import Phaser from 'phaser';
import { canvasTex, ellipse, linear, radial } from './canvasTex';
import { mulberry32, range } from '../core/rng';

export type FloorStyle = 'planks' | 'tiles' | 'carpet' | 'stone';
export type WallStyle = 'paper' | 'wood' | 'brick' | 'shelves';

/** Floor + wall band for an indoor room, painted once per room. */
export function paintInterior(scene: Phaser.Scene, key: string, w: number, h: number, wallH: number, floor: FloorStyle, wall: WallStyle, seed: number) {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return key;
  const ctx = tex.getContext();
  const rng = mulberry32(seed);
  // floor
  if (floor === 'planks') {
    for (let y = wallH; y < h; y += 26) {
      let x = -rng() * 120;
      while (x < w) {
        const len = range(rng, 120, 260);
        const c = [0x9c7a58, 0x8b6b4c, 0xa88663, 0x94714f][Math.floor(rng() * 4)];
        ctx.fillStyle = `#${c.toString(16)}`;
        ctx.fillRect(x, y, len, 25);
        ctx.fillStyle = 'rgba(60,40,25,0.35)';
        ctx.fillRect(x + len - 1, y, 1.5, 25);
        ctx.fillStyle = 'rgba(255,240,210,0.07)';
        ctx.fillRect(x, y, len, 4);
        x += len;
      }
      ctx.fillStyle = 'rgba(40,28,18,0.45)';
      ctx.fillRect(0, y + 25, w, 1.2);
    }
  } else if (floor === 'tiles' || floor === 'stone') {
    const s = floor === 'tiles' ? 48 : 64;
    for (let y = wallH; y < h; y += s) {
      for (let x = ((y / s) % 2) * (floor === 'stone' ? s / 2 : 0); x < w; x += s) {
        const light = floor === 'tiles' ? ((x / s + y / s) % 2 === 0 ? '#e9e1cf' : '#6f8f8c') : ['#a5ab9c', '#9a9f91', '#b2b6a8'][Math.floor(rng() * 3)];
        ctx.fillStyle = light;
        ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
      }
    }
  } else {
    ctx.fillStyle = '#7a4a45';
    ctx.fillRect(0, wallH, w, h - wallH);
    ctx.strokeStyle = 'rgba(232,184,96,0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(60, wallH + 60, w - 120, h - wallH - 120);
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = rng() < 0.5 ? 'rgba(255,220,200,0.06)' : 'rgba(40,20,20,0.08)';
      ctx.fillRect(rng() * w, wallH + rng() * (h - wallH), 3, 3);
    }
  }
  // soft vignette on the floor
  ctx.fillStyle = linear(ctx, 0, wallH, 0, wallH + 80, [[0, 'rgba(20,15,10,0.45)'], [1, 'rgba(20,15,10,0)']]);
  ctx.fillRect(0, wallH, w, 80);
  // wall
  if (wall === 'paper') {
    ctx.fillStyle = linear(ctx, 0, 0, 0, wallH, [[0, '#c3d4bd'], [1, '#a9c0a4']]);
    ctx.fillRect(0, 0, w, wallH);
    ctx.fillStyle = 'rgba(244,239,225,0.35)';
    for (let x = 20; x < w; x += 46) for (let y = 20; y < wallH - 70; y += 46) {
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        ctx.ellipse(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3, 1.5, a, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  } else if (wall === 'brick') {
    ctx.fillStyle = '#8a5a45';
    ctx.fillRect(0, 0, w, wallH);
    for (let y = 0; y < wallH - 60; y += 18) for (let x = (y / 18) % 2 ? -20 : 0; x < w; x += 40) {
      ctx.fillStyle = ['#9a6a52', '#8f604a', '#a37458'][Math.floor(rng() * 3)];
      ctx.fillRect(x + 1, y + 1, 38, 16);
    }
  } else if (wall === 'shelves') {
    ctx.fillStyle = '#5b4636';
    ctx.fillRect(0, 0, w, wallH);
    for (let y = 20; y < wallH - 60; y += 48) {
      ctx.fillStyle = '#3c2e24';
      ctx.fillRect(0, y + 40, w, 6);
      let x = 0;
      while (x < w) {
        const bw = range(rng, 8, 16);
        ctx.fillStyle = ['#7a4a45', '#46635f', '#c9a24e', '#5f7d4f', '#efe3c8', '#6f5238', '#8e9ed6'][Math.floor(rng() * 7)];
        const bh = range(rng, 28, 40);
        ctx.fillRect(x, y + 40 - bh, bw - 1.5, bh);
        x += bw;
        if (rng() < 0.05) x += 20;
      }
    }
  } else {
    ctx.fillStyle = linear(ctx, 0, 0, 0, wallH, [[0, '#8b6b4c'], [1, '#6f5238']]);
    ctx.fillRect(0, 0, w, wallH);
    for (let x = 0; x < w; x += 60) {
      ctx.fillStyle = 'rgba(40,28,18,0.3)';
      ctx.fillRect(x, 0, 2, wallH);
    }
  }
  // wainscot + skirting
  ctx.fillStyle = '#5b4636';
  ctx.fillRect(0, wallH - 60, w, 60);
  ctx.fillStyle = 'rgba(255,240,210,0.12)';
  for (let x = 10; x < w; x += 70) ctx.fillRect(x, wallH - 52, 56, 40);
  ctx.fillStyle = '#3c2e24';
  ctx.fillRect(0, wallH - 6, w, 6);
  tex.refresh();
  return key;
}

function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, top: string, front: string, r = 3) {
  ctx.fillStyle = front;
  ctx.beginPath();
  ctx.roundRect(x, y + h * 0.25, w, h * 0.75, r);
  ctx.fill();
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h * 0.3, r);
  ctx.fill();
}

function shadow(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = 'rgba(20,15,10,0.28)';
  ellipse(ctx, w / 2, h - 3, w * 0.46, 5);
  ctx.fill();
}

/** All furniture/props for the case locations. Origins are bottom-centre. */
export function paintFurniture(scene: Phaser.Scene) {
  const T = (key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) =>
    canvasTex(scene, key, w, h, (ctx) => {
      shadow(ctx, w, h);
      draw(ctx);
    });

  T('counter', 220, 90, (c) => {
    box(c, 4, 24, 212, 62, '#a88663', '#6f5238');
    c.fillStyle = '#c9a57a';
    for (let x = 20; x < 210; x += 48) c.fillRect(x, 46, 30, 30);
    c.fillStyle = '#3c2e24';
    c.fillRect(70, 6, 80, 20); // little window frame
    c.fillStyle = 'rgba(200,225,225,0.5)';
    c.fillRect(74, 9, 72, 15);
  });
  T('benchWood', 110, 46, (c) => {
    c.fillStyle = '#8b6b4c';
    c.fillRect(6, 14, 98, 8);
    c.fillRect(6, 26, 98, 7);
    c.fillStyle = '#5b4636';
    c.fillRect(12, 30, 6, 14);
    c.fillRect(92, 30, 6, 14);
    c.fillRect(6, 4, 98, 6);
  });
  T('lockers', 130, 120, (c) => {
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i === 2 ? '#6f8f8c' : '#7d8579';
      c.fillRect(6 + i * 30, 8, 28, 108);
      c.fillStyle = 'rgba(0,0,0,0.25)';
      for (let k = 0; k < 4; k++) c.fillRect(10 + i * 30, 16 + k * 5, 20, 2);
      c.fillStyle = '#c9a24e';
      c.fillRect(28 + i * 30, 62, 3, 8);
    }
  });
  T('deskOld', 130, 76, (c) => {
    box(c, 4, 10, 122, 62, '#8b6b4c', '#5b4636');
    c.fillStyle = '#6f5238';
    c.fillRect(14, 40, 40, 16);
    c.fillRect(76, 40, 40, 16);
    c.fillStyle = '#c9a24e';
    c.fillRect(32, 46, 6, 3);
    c.fillRect(94, 46, 6, 3);
    c.fillStyle = '#efe3c8';
    c.fillRect(30, 12, 26, 10);
    c.fillStyle = '#46635f';
    c.fillRect(70, 12, 18, 12);
  });
  T('cabinet', 76, 110, (c) => {
    box(c, 4, 4, 68, 102, '#6f5238', '#5b4636');
    for (let k = 0; k < 4; k++) {
      c.fillStyle = '#8b6b4c';
      c.fillRect(10, 32 + k * 18, 56, 15);
      c.fillStyle = '#c9a24e';
      c.fillRect(35, 38 + k * 18, 6, 3);
    }
  });
  T('bookshelf', 150, 160, (c) => {
    const rng = mulberry32(1501);
    c.fillStyle = '#5b4636';
    c.fillRect(4, 4, 142, 152);
    for (let y = 12; y < 150; y += 36) {
      c.fillStyle = '#3c2e24';
      c.fillRect(8, y + 30, 134, 4);
      let x = 10;
      while (x < 138) {
        const bw = range(rng, 6, 12);
        c.fillStyle = ['#7a4a45', '#46635f', '#c9a24e', '#5f7d4f', '#efe3c8', '#8e9ed6'][Math.floor(rng() * 6)];
        const bh = range(rng, 20, 28);
        c.fillRect(x, y + 30 - bh, bw - 1, bh);
        x += bw;
      }
    }
  });
  T('crates', 90, 76, (c) => {
    for (const [x, y, s] of [[6, 30, 42], [44, 34, 40], [24, 4, 36]] as [number, number, number][]) {
      c.fillStyle = '#a88663';
      c.fillRect(x, y, s, s);
      c.strokeStyle = '#6f5238';
      c.lineWidth = 2;
      c.strokeRect(x + 1, y + 1, s - 2, s - 2);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + s, y + s);
      c.stroke();
    }
  });
  T('trunk', 80, 54, (c) => {
    box(c, 6, 8, 68, 42, '#7a4a45', '#6a3e3a', 8);
    c.fillStyle = '#c9a24e';
    c.fillRect(6, 24, 68, 4);
    c.fillRect(36, 26, 8, 10);
  });
  T('grandClock', 50, 150, (c) => {
    c.fillStyle = '#5b4636';
    c.beginPath();
    c.roundRect(8, 6, 34, 140, [14, 14, 2, 2]);
    c.fill();
    c.fillStyle = '#efe3c8';
    ellipse(c, 25, 28, 13, 13);
    c.fill();
    c.strokeStyle = '#2a2a26';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(25, 28); c.lineTo(25, 19);
    c.moveTo(25, 28); c.lineTo(31, 31);
    c.stroke();
    c.fillStyle = 'rgba(200,225,225,0.25)';
    c.fillRect(15, 56, 20, 70);
    c.fillStyle = '#c9a24e';
    ellipse(c, 25, 108, 6, 6);
    c.fill();
  });
  T('lampStand', 30, 90, (c) => {
    c.fillStyle = '#3c2e24';
    c.fillRect(13, 20, 4, 66);
    c.fillRect(6, 84, 18, 4);
    c.fillStyle = radial(c, 15, 16, 14, [[0, '#fff4c0'], [1, '#e8b860']]);
    c.beginPath();
    c.moveTo(4, 26); c.lineTo(10, 6); c.lineTo(20, 6); c.lineTo(26, 26);
    c.fill();
  });
  T('tableRound', 90, 60, (c) => {
    c.fillStyle = '#5b4636';
    c.fillRect(42, 24, 6, 32);
    c.fillStyle = '#8b6b4c';
    ellipse(c, 45, 22, 42, 14);
    c.fill();
    c.fillStyle = 'rgba(255,240,210,0.12)';
    ellipse(c, 40, 18, 28, 7);
    c.fill();
  });
  T('mapTable', 150, 86, (c) => {
    box(c, 4, 12, 142, 70, '#8b6b4c', '#5b4636');
    c.fillStyle = '#efe3c8';
    c.save();
    c.translate(75, 22);
    c.rotate(-0.04);
    c.fillRect(-56, -10, 112, 22);
    c.strokeStyle = 'rgba(126,163,161,0.8)';
    c.beginPath();
    c.moveTo(-50, 0);
    c.quadraticCurveTo(-10, -8, 20, 2);
    c.quadraticCurveTo(40, 8, 50, -4);
    c.stroke();
    c.restore();
  });
  T('globe', 50, 66, (c) => {
    c.fillStyle = '#5b4636';
    c.fillRect(22, 40, 6, 20);
    c.fillRect(12, 58, 26, 5);
    c.fillStyle = radial(c, 22, 20, 20, [[0, '#9dbfbb'], [1, '#46635f']]);
    ellipse(c, 25, 24, 17, 17);
    c.fill();
    c.fillStyle = 'rgba(169,192,164,0.9)';
    ellipse(c, 20, 18, 6, 4, 0.5);
    c.fill();
    ellipse(c, 31, 30, 5, 3, -0.3);
    c.fill();
    c.strokeStyle = '#c9a24e';
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(25, 24, 20, Math.PI * 0.7, Math.PI * 2.1);
    c.stroke();
  });
  T('fireplace', 140, 120, (c) => {
    c.fillStyle = '#9a9f91';
    c.fillRect(8, 20, 124, 96);
    c.fillStyle = '#7d8579';
    c.fillRect(0, 14, 140, 12);
    c.fillStyle = '#2a211c';
    c.beginPath();
    c.roundRect(36, 50, 68, 66, [30, 30, 0, 0]);
    c.fill();
    c.fillStyle = radial(c, 70, 104, 26, [[0, 'rgba(242,180,96,0.9)'], [1, 'rgba(242,180,96,0)']]);
    c.fillRect(40, 70, 60, 46);
  });
  T('noticeBoard', 100, 80, (c) => {
    c.fillStyle = '#8b6b4c';
    c.fillRect(4, 4, 92, 70);
    c.fillStyle = '#c9a57a';
    c.fillRect(10, 10, 80, 58);
    for (const [x, y, col] of [[16, 14, '#efe3c8'], [46, 18, '#f4efe1'], [24, 40, '#e9d7a5'], [60, 42, '#efe3c8']] as [number, number, string][]) {
      c.fillStyle = col;
      c.fillRect(x, y, 26, 20);
      c.fillStyle = '#e9928a';
      ellipse(c, x + 13, y + 2, 2, 2);
      c.fill();
    }
  });
  T('suitcases', 80, 70, (c) => {
    box(c, 8, 34, 64, 32, '#7a4a45', '#6a3e3a', 5);
    box(c, 14, 10, 50, 28, '#46635f', '#3a554f', 5);
    c.fillStyle = '#c9a24e';
    c.fillRect(34, 6, 10, 4);
    c.fillStyle = '#efe3c8';
    c.fillRect(50, 46, 10, 7); // a tag
  });
  T('trainSeats', 130, 66, (c) => {
    for (const x of [8, 68]) {
      c.fillStyle = '#46635f';
      c.beginPath();
      c.roundRect(x, 6, 54, 40, 8);
      c.fill();
      c.fillStyle = '#5f7d63';
      c.beginPath();
      c.roundRect(x, 40, 54, 20, 6);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.08)';
      c.fillRect(x + 6, 10, 42, 6);
    }
  });
  T('stove', 56, 80, (c) => {
    c.fillStyle = '#2a2a26';
    c.fillRect(20, 2, 16, 24);
    c.beginPath();
    c.roundRect(8, 24, 40, 50, 8);
    c.fill();
    c.fillStyle = 'rgba(242,160,80,0.7)';
    c.fillRect(18, 48, 20, 12);
  });
  T('departureBoard', 200, 100, (c) => {
    c.fillStyle = '#2a2a26';
    c.fillRect(4, 4, 192, 92);
    c.fillStyle = '#c9a24e';
    c.fillRect(4, 4, 192, 6);
    for (let k = 0; k < 5; k++) {
      c.fillStyle = 'rgba(244,239,225,0.85)';
      c.fillRect(16, 20 + k * 14, 30, 7);
      c.fillStyle = 'rgba(244,239,225,0.2)';
      c.fillRect(56, 20 + k * 14, 120, 7);
      c.strokeStyle = 'rgba(244,239,225,0.5)';
      c.lineWidth = 0.8;
      for (let s = 0; s < 12; s++) {
        c.beginPath();
        c.moveTo(60 + s * 9, 20 + k * 14);
        c.lineTo(64 + s * 9, 27 + k * 14);
        c.stroke();
      }
    }
  });
  T('readingLamp', 30, 34, (c) => {
    c.fillStyle = '#c9a24e';
    c.fillRect(13, 14, 4, 16);
    c.fillRect(7, 28, 16, 3);
    c.fillStyle = '#5f7d4f';
    c.beginPath();
    c.moveTo(4, 16); c.lineTo(15, 4); c.lineTo(26, 16);
    c.fill();
  });
  T('ladder', 44, 150, (c) => {
    c.strokeStyle = '#8b6b4c';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(10, 146); c.lineTo(16, 4);
    c.moveTo(34, 146); c.lineTo(28, 4);
    c.stroke();
    c.lineWidth = 3;
    for (let y = 16; y < 140; y += 18) {
      c.beginPath();
      c.moveTo(12 + (146 - y) * 0.04, y);
      c.lineTo(32 - (146 - y) * 0.04, y);
      c.stroke();
    }
  });

  // --- exterior buildings for the station and Hollowmere ---
  canvasTex(scene, 'stationFacade', 520, 280, (c) => {
    c.fillStyle = 'rgba(20,30,25,0.3)';
    ellipse(c, 260, 272, 250, 10);
    c.fill();
    c.fillStyle = linear(c, 0, 100, 0, 270, [[0, '#d9c9a6'], [1, '#bfae8a']]);
    c.fillRect(20, 100, 480, 170);
    c.fillStyle = '#5f7d4f';
    c.beginPath();
    c.moveTo(0, 110); c.lineTo(60, 30); c.lineTo(460, 30); c.lineTo(520, 110);
    c.fill();
    c.fillStyle = 'rgba(31,51,38,0.3)';
    for (let x = 70; x < 460; x += 22) c.fillRect(x, 36, 2, 70);
    c.fillStyle = '#efe3c8';
    c.beginPath();
    c.arc(260, 64, 22, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#2a2a26';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(260, 64); c.lineTo(260, 50);
    c.moveTo(260, 64); c.lineTo(270, 70);
    c.stroke();
    // door + windows
    c.fillStyle = '#6f8f7c';
    c.beginPath();
    c.roundRect(234, 176, 52, 94, [24, 24, 0, 0]);
    c.fill();
    for (const x of [70, 150, 330, 410]) {
      c.fillStyle = 'rgba(40,50,42,0.75)';
      c.beginPath();
      c.roundRect(x, 150, 44, 64, [20, 20, 2, 2]);
      c.fill();
      c.strokeStyle = '#efe3c8';
      c.lineWidth = 3;
      c.stroke();
    }
    // sign with the name scraped off
    c.fillStyle = '#5b4636';
    c.fillRect(170, 118, 180, 24);
    c.strokeStyle = 'rgba(244,239,225,0.6)';
    c.lineWidth = 1;
    for (let s = 0; s < 18; s++) {
      c.beginPath();
      c.moveTo(184 + s * 9, 124);
      c.lineTo(190 + s * 9, 136);
      c.stroke();
    }
  });
  canvasTex(scene, 'trainCar', 420, 180, (c) => {
    c.fillStyle = 'rgba(20,30,25,0.3)';
    ellipse(c, 210, 172, 205, 8);
    c.fill();
    c.fillStyle = '#2a2a26';
    for (const x of [70, 120, 300, 350]) {
      ellipse(c, x, 160, 18, 18);
      c.fill();
    }
    c.fillStyle = linear(c, 0, 20, 0, 150, [[0, '#46635f'], [1, '#2f4a34']]);
    c.beginPath();
    c.roundRect(10, 20, 400, 130, 18);
    c.fill();
    c.fillStyle = '#efe3c8';
    c.fillRect(10, 112, 400, 6);
    for (let x = 34; x < 390; x += 58) {
      c.fillStyle = 'rgba(242,212,143,0.55)';
      c.beginPath();
      c.roundRect(x, 42, 40, 44, 8);
      c.fill();
    }
    c.fillStyle = '#c9a24e';
    c.fillRect(196, 60, 28, 88);
    c.fillStyle = '#2f4a34';
    c.fillRect(200, 64, 20, 80);
  });
  for (let v = 0; v < 3; v++) {
    canvasTex(scene, `cottage${v}`, 220, 200, (c) => {
      const walls = ['#efe3c8', '#e6d3b4', '#d9c9a6'][v];
      const roof = ['#7a4a45', '#5f7d4f', '#46635f'][v];
      c.fillStyle = 'rgba(20,30,25,0.3)';
      ellipse(c, 110, 194, 104, 8);
      c.fill();
      c.fillStyle = walls;
      c.fillRect(24, 86, 172, 108);
      c.fillStyle = roof;
      c.beginPath();
      c.moveTo(8, 96); c.lineTo(110, 14); c.lineTo(212, 96);
      c.fill();
      c.fillStyle = '#5b4636';
      c.beginPath();
      c.roundRect(94, 128, 34, 66, [14, 14, 0, 0]);
      c.fill();
      for (const x of [44, 150]) {
        c.fillStyle = 'rgba(40,50,42,0.7)';
        c.fillRect(x, 116, 30, 30);
        c.strokeStyle = '#efe3c8';
        c.lineWidth = 3;
        c.strokeRect(x, 116, 30, 30);
      }
      c.fillStyle = 'rgba(95,125,79,0.75)';
      for (let i = 0; i < 6; i++) {
        ellipse(c, 30 + i * 32, 192, 14, 7);
        c.fill();
      }
    });
  }
  canvasTex(scene, 'libraryFacade', 420, 300, (c) => {
    c.fillStyle = 'rgba(20,30,25,0.3)';
    ellipse(c, 210, 292, 200, 10);
    c.fill();
    c.fillStyle = linear(c, 0, 60, 0, 290, [[0, '#d9d4c4'], [1, '#b8b2a0']]);
    c.fillRect(30, 80, 360, 210);
    c.fillStyle = '#c9c3b0';
    c.beginPath();
    c.moveTo(14, 90); c.lineTo(210, 10); c.lineTo(406, 90);
    c.fill();
    for (const x of [60, 120, 280, 340]) {
      c.fillStyle = '#e9e4d6';
      c.fillRect(x, 96, 20, 190);
    }
    // many small windows (the "many-windowed building" from the map fragment)
    for (let y = 110; y < 240; y += 40) for (let x = 150; x < 270; x += 30) {
      c.fillStyle = 'rgba(242,212,143,0.55)';
      c.fillRect(x, y, 18, 26);
    }
    c.fillStyle = '#46635f';
    c.beginPath();
    c.roundRect(186, 230, 48, 60, [24, 24, 0, 0]);
    c.fill();
  });
  canvasTex(scene, 'well', 80, 90, (c) => {
    c.fillStyle = '#9a9f91';
    c.fillRect(12, 50, 56, 36);
    c.fillStyle = '#5b4636';
    c.fillRect(14, 10, 6, 44);
    c.fillRect(60, 10, 6, 44);
    c.fillStyle = '#7a4a45';
    c.beginPath();
    c.moveTo(6, 16); c.lineTo(40, 0); c.lineTo(74, 16);
    c.fill();
  });
  canvasTex(scene, 'lampPost', 30, 110, (c) => {
    c.fillStyle = '#2a2a26';
    c.fillRect(13, 24, 4, 84);
    c.fillRect(7, 104, 16, 5);
    c.fillStyle = radial(c, 15, 16, 12, [[0, '#fff4c0'], [1, '#e8b860']]);
    c.fillRect(8, 8, 14, 18);
    c.fillStyle = '#2a2a26';
    c.fillRect(6, 4, 18, 5);
  });
}
