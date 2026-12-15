import Phaser from 'phaser';
import { canvasTex, ellipse, linear, radial } from './canvasTex';
import { EXPRESSIONS, type CharacterDef, type Expression } from '../characters/defs';

/**
 * Paints every body part of a character into textures. Parts are assembled by
 * CharacterRig. Origins (in 1x px) are exported so the rig can pivot correctly.
 */

export const PART = {
  leg: { w: 12, h: 38, ox: 6, oy: 2 },
  arm: { w: 11, h: 35, ox: 5.5, oy: 4 },
  head: { w: 42, h: 46, ox: 21, oy: 24 },
  face: { w: 32, h: 26, ox: 16, oy: 11 },
  hairFront: { w: 48, h: 46, ox: 24, oy: 25 },
  hairBack: { w: 50, h: 76, ox: 25, oy: 22 },
  headBack: { w: 46, h: 48, ox: 23, oy: 25 },
} as const;

export function torsoSize(d: CharacterDef) {
  const w = d.shoulder * 2 + 12;
  const h = d.bottomStyle === 'skirt' ? 60 : 46;
  return { w, h, ox: w / 2, oy: 36 };
}

export const key = (d: CharacterDef, part: string) => `${d.id}_${part}`;

export function paintCharacter(scene: Phaser.Scene, d: CharacterDef) {
  paintLeg(scene, d);
  paintArm(scene, d);
  paintTorso(scene, d);
  paintHead(scene, d);
  paintHair(scene, d);
  for (const e of EXPRESSIONS) paintFace(scene, d, e);
}

function paintLeg(scene: Phaser.Scene, d: CharacterDef) {
  const { w, h } = PART.leg;
  canvasTex(scene, key(d, 'leg'), w, h, (ctx) => {
    if (d.bottomStyle === 'trousers') {
      ctx.fillStyle = linear(ctx, 0, 0, w, 0, [[0, d.bottom], [1, d.bottomShade]]);
      ctx.beginPath();
      ctx.roundRect(1.5, 0, 9, 32, [2, 2, 1, 1]);
      ctx.fill();
      ctx.fillStyle = d.skinShade;
      ctx.fillRect(3, 31, 6, 2.5);
    } else {
      ctx.fillStyle = linear(ctx, 0, 0, w, 0, [[0, d.skin], [1, d.skinShade]]);
      ctx.beginPath();
      ctx.roundRect(3, 0, 6, 33, 3);
      ctx.fill();
    }
    // shoe
    ctx.fillStyle = d.shoe;
    ellipse(ctx, 6, 34.5, 5.2, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ellipse(ctx, 5, 33.6, 2.4, 1);
    ctx.fill();
  });
}

function paintArm(scene: Phaser.Scene, d: CharacterDef) {
  const { w, h } = PART.arm;
  canvasTex(scene, key(d, 'arm'), w, h, (ctx) => {
    const cx = w / 2;
    if (d.id === 'neilu') {
      // rolled sleeve to the elbow, then forearm
      ctx.fillStyle = linear(ctx, 0, 0, w, 0, [[0, d.skin], [1, d.skinShade]]);
      ctx.beginPath();
      ctx.roundRect(cx - 3.4, 10, 6.8, 21, 3);
      ctx.fill();
      ctx.fillStyle = linear(ctx, 0, 0, w, 0, [[0, d.top], [1, d.topShade]]);
      ctx.beginPath();
      ctx.roundRect(cx - 4.8, 0, 9.6, 15, 4);
      ctx.fill();
      ctx.fillStyle = d.topAccent;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(cx - 4.8, 12.5, 9.6, 2);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = linear(ctx, 0, 0, w, 0, [[0, d.top], [1, d.topShade]]);
      ctx.beginPath();
      ctx.roundRect(cx - 4.3, 0, 8.6, 28, 4);
      ctx.fill();
      ctx.fillStyle = d.topShade;
      ctx.fillRect(cx - 4.3, 25, 8.6, 2.4);
    }
    // hand
    ctx.fillStyle = d.skin;
    ellipse(ctx, cx, 31, 3.8, 3.6);
    ctx.fill();
    ctx.fillStyle = d.skinShade;
    ellipse(ctx, cx + 1.2, 31.8, 1.6, 2);
    ctx.globalAlpha = 0.5;
    ctx.fill();
    ctx.globalAlpha = 1;
  });
}

function paintTorso(scene: Phaser.Scene, d: CharacterDef) {
  const { w, h } = torsoSize(d);
  const cx = w / 2;
  const s = d.shoulder;
  canvasTex(scene, key(d, 'torso'), w, h, (ctx) => {
    // neck
    ctx.fillStyle = d.skinShade;
    ctx.fillRect(cx - 3.5, 0, 7, 7);
    if (d.bottomStyle === 'skirt') {
      // sundress skirt, gently flared with a soft hem
      ctx.fillStyle = linear(ctx, 0, 28, 0, h, [[0, d.bottom], [1, d.bottomShade]]);
      ctx.beginPath();
      ctx.moveTo(cx - s + 3, 26);
      ctx.lineTo(cx + s - 3, 26);
      ctx.quadraticCurveTo(cx + s + 4, h - 10, cx + s + 5, h - 3);
      for (let i = 0; i <= 6; i++) {
        const x = cx + s + 5 - ((2 * s + 10) * i) / 6;
        ctx.quadraticCurveTo(x + (2 * s + 10) / 12, h + 0.5, x, h - 3);
      }
      ctx.quadraticCurveTo(cx - s - 4, h - 10, cx - s + 3, 26);
      ctx.fill();
      // tiny embroidered lilies on the hem
      ctx.fillStyle = 'rgba(156,181,154,0.75)';
      for (let i = 0; i < 4; i++) {
        ellipse(ctx, cx - s + 2 + i * ((2 * s) / 3), h - 7, 1.4, 1.4);
        ctx.fill();
      }
      // bodice (cream dress)
      ctx.fillStyle = d.topAccent;
      ctx.beginPath();
      ctx.roundRect(cx - s + 3, 4, 2 * s - 6, 26, 5);
      ctx.fill();
      // sage cardigan, open at the front
      ctx.fillStyle = linear(ctx, 0, 0, w, 0, [[0, d.top], [0.5, d.top], [1, d.topShade]]);
      ctx.beginPath();
      ctx.moveTo(cx - s, 7);
      ctx.quadraticCurveTo(cx - s, 3, cx - s + 5, 3);
      ctx.lineTo(cx - 3, 4);
      ctx.lineTo(cx - 4, 30);
      ctx.lineTo(cx - s + 2, 30);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + s, 7);
      ctx.quadraticCurveTo(cx + s, 3, cx + s - 5, 3);
      ctx.lineTo(cx + 3, 4);
      ctx.lineTo(cx + 4, 30);
      ctx.lineTo(cx + s - 2, 30);
      ctx.closePath();
      ctx.fill();
      // ribbon at the waist
      ctx.fillStyle = '#7f9a7c';
      ctx.fillRect(cx - s + 4, 25, 2 * s - 8, 2.5);
    } else {
      // trousers waist
      ctx.fillStyle = d.bottom;
      ctx.beginPath();
      ctx.roundRect(cx - s + 3, 30, 2 * s - 6, h - 30, 3);
      ctx.fill();
      ctx.fillStyle = d.shoe;
      ctx.fillRect(cx - s + 3, 31, 2 * s - 6, 2.5); // belt
      // shirt
      ctx.fillStyle = linear(ctx, 0, 0, w, 0, [[0, d.top], [0.6, d.top], [1, d.topShade]]);
      ctx.beginPath();
      ctx.moveTo(cx - s + 1, 8);
      ctx.quadraticCurveTo(cx - s, 3, cx - s + 6, 2.5);
      ctx.lineTo(cx + s - 6, 2.5);
      ctx.quadraticCurveTo(cx + s, 3, cx + s - 1, 8);
      ctx.lineTo(cx + s - 3, 33);
      ctx.lineTo(cx - s + 3, 33);
      ctx.closePath();
      ctx.fill();
      // open collar
      ctx.fillStyle = d.skin;
      ctx.beginPath();
      ctx.moveTo(cx - 4, 2.5);
      ctx.lineTo(cx + 4, 2.5);
      ctx.lineTo(cx, 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = d.topShade;
      ctx.beginPath();
      ctx.moveTo(cx - 6, 2.5);
      ctx.lineTo(cx - 1, 11);
      ctx.lineTo(cx - 3, 3);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 6, 2.5);
      ctx.lineTo(cx + 1, 11);
      ctx.lineTo(cx + 3, 3);
      ctx.fill();
      // buttons
      ctx.fillStyle = d.topAccent;
      for (let y = 14; y < 32; y += 6) {
        ellipse(ctx, cx, y, 0.9, 0.9);
        ctx.fill();
      }
    }
  });
}

function paintHead(scene: Phaser.Scene, d: CharacterDef) {
  const { w, h, ox, oy } = PART.head;
  canvasTex(scene, key(d, 'head'), w, h, (ctx) => {
    // ears
    ctx.fillStyle = d.skinShade;
    ellipse(ctx, ox - 16.5, oy + 2, 3, 4.2);
    ctx.fill();
    ellipse(ctx, ox + 16.5, oy + 2, 3, 4.2);
    ctx.fill();
    // face shape: soft, slightly wider at the cheeks
    ctx.fillStyle = radial(ctx, ox - 4, oy - 4, 22, [[0, d.skin], [0.75, d.skin], [1, d.skinShade]]);
    ctx.beginPath();
    ctx.moveTo(ox, oy - 17);
    ctx.bezierCurveTo(ox + 13, oy - 17, ox + 17, oy - 6, ox + 16.5, oy + 3);
    ctx.bezierCurveTo(ox + 16, oy + 12, ox + 8, oy + 17.5, ox, oy + 17.5);
    ctx.bezierCurveTo(ox - 8, oy + 17.5, ox - 16, oy + 12, ox - 16.5, oy + 3);
    ctx.bezierCurveTo(ox - 17, oy - 6, ox - 13, oy - 17, ox, oy - 17);
    ctx.fill();
  });
}

function curl(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, shine: string) {
  ctx.fillStyle = col;
  ellipse(ctx, x, y, r, r);
  ctx.fill();
  ctx.strokeStyle = shine;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(x - r * 0.15, y - r * 0.1, r * 0.55, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
}

function paintHair(scene: Phaser.Scene, d: CharacterDef) {
  const hf = PART.hairFront;
  const hb = PART.hairBack;
  const hk = PART.headBack;
  if (d.hairStyle === 'long') {
    // long straight hair falling behind the shoulders
    canvasTex(scene, key(d, 'hairBack'), hb.w, hb.h, (ctx) => {
      const x = hb.ox, y = hb.oy;
      ctx.fillStyle = linear(ctx, 0, 0, 0, hb.h, [[0, d.hair], [0.8, d.hair], [1, '#241c17']]);
      ctx.beginPath();
      ctx.moveTo(x - 19, y - 6);
      ctx.quadraticCurveTo(x - 22, y + 30, x - 20, y + 50);
      ctx.quadraticCurveTo(x - 10, y + 54, x, y + 51);
      ctx.quadraticCurveTo(x + 10, y + 54, x + 20, y + 50);
      ctx.quadraticCurveTo(x + 22, y + 30, x + 19, y - 6);
      ctx.quadraticCurveTo(x, y - 26, x - 19, y - 6);
      ctx.fill();
      ctx.strokeStyle = d.hairShine;
      ctx.lineWidth = 0.9;
      for (const sx of [-12, -5, 5, 12]) {
        ctx.beginPath();
        ctx.moveTo(x + sx, y + 6);
        ctx.quadraticCurveTo(x + sx * 1.15, y + 28, x + sx * 1.05, y + 46);
        ctx.stroke();
      }
    });
    canvasTex(scene, key(d, 'hairFront'), hf.w, hf.h, (ctx) => {
      const x = hf.ox, y = hf.oy;
      ctx.fillStyle = d.hair;
      // crown
      ctx.beginPath();
      ctx.moveTo(x - 18, y + 2);
      ctx.bezierCurveTo(x - 20, y - 16, x - 8, y - 21, x + 2, y - 20.5);
      ctx.bezierCurveTo(x + 14, y - 20, x + 20, y - 12, x + 18.5, y + 2);
      // side-swept fringe
      ctx.quadraticCurveTo(x + 14, y - 8, x + 6, y - 9);
      ctx.quadraticCurveTo(x - 4, y - 6, x - 12, y - 3);
      ctx.quadraticCurveTo(x - 15, y + 4, x - 18, y + 2);
      ctx.fill();
      // strands framing the face
      ctx.beginPath();
      ctx.moveTo(x - 18, y - 2);
      ctx.quadraticCurveTo(x - 20, y + 14, x - 15, y + 22);
      ctx.lineTo(x - 13.5, y + 6);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 18.5, y - 2);
      ctx.quadraticCurveTo(x + 20, y + 14, x + 15.5, y + 22);
      ctx.lineTo(x + 14, y + 6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = d.hairShine;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(x - 2, y - 4, 15, Math.PI * 1.2, Math.PI * 1.55);
      ctx.stroke();
      // tiny lily clip
      ctx.fillStyle = '#faf6ec';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ellipse(ctx, x + 13 + Math.cos(a) * 2, y - 10 + Math.sin(a) * 2, 1.8, 1.1, a);
        ctx.fill();
      }
      ctx.fillStyle = '#e8b860';
      ellipse(ctx, x + 13, y - 10, 0.9, 0.9);
      ctx.fill();
    });
    canvasTex(scene, key(d, 'headBack'), hk.w, hk.h, (ctx) => {
      const x = hk.ox, y = hk.oy;
      ctx.fillStyle = d.hair;
      ellipse(ctx, x, y - 1, 18.5, 19.5);
      ctx.fill();
      ctx.strokeStyle = d.hairShine;
      ctx.lineWidth = 1;
      for (const sx of [-9, 0, 9]) {
        ctx.beginPath();
        ctx.moveTo(x + sx * 0.4, y - 17);
        ctx.quadraticCurveTo(x + sx, y, x + sx * 1.1, y + 18);
        ctx.stroke();
      }
    });
  } else {
    // short black curls
    canvasTex(scene, key(d, 'hairBack'), 4, 4, () => {});
    const curls = (ctx: CanvasRenderingContext2D, x: number, y: number, back: boolean) => {
      const pts: [number, number, number][] = [];
      for (let i = 0; i < 15; i++) {
        const a = Math.PI * (1.02 + (i / 14) * 0.96);
        pts.push([x + Math.cos(a) * 15.5, y - 1 + Math.sin(a) * 16, 4.6]);
      }
      for (let i = 0; i < 8; i++) {
        const a = Math.PI * (1.15 + (i / 7) * 0.7);
        pts.push([x + Math.cos(a) * 9, y - 4 + Math.sin(a) * 10, 4.4]);
      }
      if (back) for (let yy = -6; yy <= 14; yy += 6) for (let xx = -14; xx <= 14; xx += 6) pts.push([x + xx, y + yy, 4.4]);
      else {
        // fringe curls
        pts.push([x - 8, y - 9, 4], [x - 2, y - 11, 4.2], [x + 5, y - 10, 4], [x + 11, y - 7, 3.6], [x - 13, y - 5, 3.6]);
      }
      for (const [px, py, r] of pts) curl(ctx, px, py, r, d.hair, d.hairShine);
    };
    canvasTex(scene, key(d, 'hairFront'), hf.w, hf.h, (ctx) => curls(ctx, hf.ox, hf.oy, false));
    canvasTex(scene, key(d, 'headBack'), hk.w, hk.h, (ctx) => {
      ctx.fillStyle = d.hair;
      ellipse(ctx, hk.ox, hk.oy, 16.5, 17.5);
      ctx.fill();
      curls(ctx, hk.ox, hk.oy, true);
    });
  }
}

/** Faces are drawn without skin so one head texture serves every expression. */
function paintFace(scene: Phaser.Scene, d: CharacterDef, e: Expression) {
  const { w, h, ox, oy } = PART.face;
  canvasTex(scene, key(d, `face_${e}`), w, h, (ctx) => {
    const ex = 6.3; // eye x offset
    const ey = oy;
    const ink = d.eye;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const openEye = (x: number, ry = 3.1, look = 0) => {
      ctx.fillStyle = ink;
      ellipse(ctx, x + look, ey, 2.4, ry);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ellipse(ctx, x + look + 0.9, ey - 1.1, 0.9, 0.9);
      ctx.fill();
      ellipse(ctx, x + look - 0.8, ey + 1.2, 0.45, 0.45);
      ctx.fill();
    };
    const arcEye = (x: number, up = true) => {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (up) ctx.arc(x, ey + 1.5, 2.6, Math.PI * 1.15, Math.PI * 1.85);
      else ctx.arc(x, ey - 1.2, 2.6, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    };
    const brow = (x: number, tilt: number, lift = 0) => {
      ctx.strokeStyle = d.hair;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x - 2.8, ey - 5.6 - lift + tilt);
      ctx.quadraticCurveTo(x, ey - 6.8 - lift, x + 2.8, ey - 5.6 - lift - tilt);
      ctx.stroke();
    };
    const blush = (a = 0.55) => {
      ctx.fillStyle = `rgba(233,146,138,${a})`;
      ellipse(ctx, ox - 10, ey + 5, 3.6, 2);
      ctx.fill();
      ellipse(ctx, ox + 10, ey + 5, 3.6, 2);
      ctx.fill();
    };
    const mouth = (kind: 'smile' | 'big' | 'o' | 'flat' | 'wobble' | 'pout' | 'side' | 'tiny') => {
      const my = ey + 8;
      ctx.strokeStyle = d.lip;
      ctx.fillStyle = d.lip;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      switch (kind) {
        case 'smile':
          ctx.arc(ox, my - 2.2, 3.2, Math.PI * 0.2, Math.PI * 0.8);
          ctx.stroke();
          break;
        case 'tiny':
          ctx.arc(ox + 0.5, my - 1.2, 1.8, Math.PI * 0.2, Math.PI * 0.8);
          ctx.stroke();
          break;
        case 'big':
          ctx.moveTo(ox - 3.6, my - 1);
          ctx.quadraticCurveTo(ox, my + 4.6, ox + 3.6, my - 1);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#e9928a';
          ellipse(ctx, ox, my + 1.6, 1.6, 0.9);
          ctx.fill();
          break;
        case 'o':
          ellipse(ctx, ox, my, 1.7, 2.1);
          ctx.fill();
          break;
        case 'flat':
          ctx.moveTo(ox - 2, my);
          ctx.lineTo(ox + 2, my);
          ctx.stroke();
          break;
        case 'wobble':
          ctx.moveTo(ox - 3, my + 0.6);
          ctx.quadraticCurveTo(ox - 1.5, my - 1, ox, my + 0.4);
          ctx.quadraticCurveTo(ox + 1.5, my - 1, ox + 3, my + 0.6);
          ctx.stroke();
          break;
        case 'pout':
          ellipse(ctx, ox, my, 1.6, 1.1);
          ctx.fill();
          break;
        case 'side':
          ctx.moveTo(ox - 2.4, my - 0.2);
          ctx.quadraticCurveTo(ox + 1, my + 1.6, ox + 3.4, my - 1.6);
          ctx.stroke();
          break;
      }
    };

    switch (e) {
      case 'neutral':
        brow(ox - ex, 0); brow(ox + ex, 0);
        openEye(ox - ex); openEye(ox + ex);
        mouth('tiny');
        break;
      case 'smile':
        brow(ox - ex, 0, 0.5); brow(ox + ex, 0, 0.5);
        openEye(ox - ex); openEye(ox + ex);
        blush(0.25);
        mouth('smile');
        break;
      case 'happy':
        brow(ox - ex, 0, 1); brow(ox + ex, 0, 1);
        arcEye(ox - ex); arcEye(ox + ex);
        blush(0.4);
        mouth('big');
        break;
      case 'blush':
        brow(ox - ex, 0.4); brow(ox + ex, 0.4);
        openEye(ox - ex, 2.8, 1); openEye(ox + ex, 2.8, 1);
        blush(0.85);
        mouth('smile');
        break;
      case 'shy':
        brow(ox - ex, 0.8, -0.2); brow(ox + ex, 0.8, -0.2);
        ctx.save();
        ctx.translate(0, 1.2);
        openEye(ox - ex, 2.4, -1.2); openEye(ox + ex, 2.4, -1.2);
        ctx.restore();
        blush(0.8);
        mouth('tiny');
        break;
      case 'surprised':
        brow(ox - ex, 0, 2.2); brow(ox + ex, 0, 2.2);
        openEye(ox - ex, 3.7); openEye(ox + ex, 3.7);
        mouth('o');
        break;
      case 'teary': {
        brow(ox - ex, -1.4, 1.2); brow(ox + ex, 1.4, 1.2);
        ctx.fillStyle = ink;
        ellipse(ctx, ox - ex, ey, 3, 3.6); ctx.fill();
        ellipse(ctx, ox + ex, ey, 3, 3.6); ctx.fill();
        ctx.fillStyle = '#ffffff';
        for (const x of [ox - ex, ox + ex]) {
          ellipse(ctx, x + 1, ey - 1.3, 1.3, 1.3); ctx.fill();
          ellipse(ctx, x - 1, ey + 1.4, 0.7, 0.7); ctx.fill();
        }
        ctx.fillStyle = 'rgba(160,210,230,0.85)';
        ellipse(ctx, ox - ex, ey + 3.4, 3.2, 1.1); ctx.fill();
        ellipse(ctx, ox + ex, ey + 3.4, 3.2, 1.1); ctx.fill();
        blush(0.6);
        mouth('wobble');
        break;
      }
      case 'sleepy':
        brow(ox - ex, 0, -0.4); brow(ox + ex, 0, -0.4);
        arcEye(ox - ex, false); arcEye(ox + ex, false);
        blush(0.35);
        mouth('tiny');
        break;
      case 'pout':
        brow(ox - ex, 1.2); brow(ox + ex, -1.2);
        openEye(ox - ex, 2.9); openEye(ox + ex, 2.9);
        blush(0.45);
        mouth('pout');
        break;
      case 'smug':
        brow(ox - ex, 0, 0.3); brow(ox + ex, -1, 1.6);
        ctx.fillStyle = ink;
        for (const x of [ox - ex, ox + ex]) {
          ellipse(ctx, x, ey + 0.6, 2.4, 2.1); ctx.fill();
        }
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.2;
        for (const x of [ox - ex, ox + ex]) {
          ctx.beginPath(); ctx.moveTo(x - 3, ey - 1); ctx.lineTo(x + 3, ey - 1.4); ctx.stroke();
        }
        mouth('side');
        break;
      case 'thinking':
        brow(ox - ex, -0.6, 0.6); brow(ox + ex, 0.6, 1.4);
        openEye(ox - ex, 3, 1.4); openEye(ox + ex, 3, 1.4);
        ctx.translate(-1, 0);
        mouth('flat');
        break;
    }
  });
}
