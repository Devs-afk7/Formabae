import Phaser from 'phaser';
import { canvasTex, ellipse, linear, radial } from './canvasTex';

/** Camp: tent, blanket (with a top layer to tuck sleepers in), lantern, light pool, stars. */
export function paintCamp(scene: Phaser.Scene) {
  canvasTex(scene, 'tent', 150, 110, (ctx) => {
    ctx.fillStyle = 'rgba(20,30,25,0.25)';
    ellipse(ctx, 75, 104, 70, 7);
    ctx.fill();
    // body
    ctx.fillStyle = linear(ctx, 0, 10, 0, 104, [[0, '#f4efe1'], [1, '#d9cdb0']]);
    ctx.beginPath();
    ctx.moveTo(8, 104);
    ctx.lineTo(75, 10);
    ctx.lineTo(142, 104);
    ctx.closePath();
    ctx.fill();
    // sage flap, open
    ctx.fillStyle = '#9cb59a';
    ctx.beginPath();
    ctx.moveTo(75, 18);
    ctx.lineTo(52, 104);
    ctx.lineTo(75, 104);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3c3a30';
    ctx.beginPath();
    ctx.moveTo(75, 30);
    ctx.lineTo(75, 104);
    ctx.lineTo(98, 104);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c3d4bd';
    ctx.beginPath();
    ctx.moveTo(75, 18);
    ctx.quadraticCurveTo(96, 60, 108, 104);
    ctx.lineTo(98, 104);
    ctx.lineTo(75, 30);
    ctx.fill();
    // seams and guy ropes
    ctx.strokeStyle = 'rgba(91,70,54,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(75, 10); ctx.lineTo(30, 104);
    ctx.moveTo(75, 10); ctx.lineTo(120, 104);
    ctx.stroke();
    ctx.strokeStyle = '#8b6b4c';
    ctx.beginPath();
    ctx.moveTo(75, 10); ctx.lineTo(75, 4);
    ctx.stroke();
    // bunting
    const cols = ['#e8b860', '#9cb59a', '#e9928a', '#f4efe1', '#6f8f8c'];
    for (let i = 0; i < 5; i++) {
      const x = 40 + i * 9, y = 58 - i * 9;
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 6, y - 2);
      ctx.lineTo(x + 4, y + 6);
      ctx.fill();
    }
  });

  const plaid = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = '#a9c0a4';
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 8);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 8);
    ctx.clip();
    ctx.fillStyle = 'rgba(244,239,225,0.55)';
    for (let x = 8; x < w; x += 22) ctx.fillRect(x, 0, 7, h);
    for (let y = 6; y < h; y += 18) ctx.fillRect(0, y, w, 6);
    ctx.fillStyle = 'rgba(47,74,52,0.25)';
    for (let x = 15; x < w; x += 22) ctx.fillRect(x, 0, 2, h);
    ctx.restore();
  };
  canvasTex(scene, 'blanket', 150, 66, (ctx) => {
    ctx.fillStyle = 'rgba(20,30,25,0.2)';
    ellipse(ctx, 75, 38, 74, 30);
    ctx.fill();
    ctx.save();
    ctx.translate(4, 4);
    plaid(ctx, 142, 56);
    ctx.restore();
  });
  // the top half of the blanket, drawn over sleepers
  canvasTex(scene, 'blanketTop', 104, 44, (ctx) => {
    plaid(ctx, 104, 40);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, 0, 104, 6);
  });

  canvasTex(scene, 'lantern', 22, 40, (ctx) => {
    ctx.strokeStyle = '#3c2e24';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(11, 7, 5, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#5b4636';
    ctx.fillRect(4, 9, 14, 4);
    ctx.fillRect(4, 33, 14, 5);
    ctx.fillStyle = radial(ctx, 11, 23, 9, [[0, '#fff4c0'], [0.6, '#f2d48f'], [1, '#e8b860']]);
    ctx.fillRect(5, 13, 12, 20);
    ctx.strokeStyle = '#5b4636';
    ctx.beginPath();
    ctx.moveTo(5, 13); ctx.lineTo(5, 33);
    ctx.moveTo(17, 13); ctx.lineTo(17, 33);
    ctx.stroke();
  });
  canvasTex(scene, 'lightPool', 128, 128, (ctx) => {
    ctx.fillStyle = radial(ctx, 64, 64, 64, [[0, 'rgba(255,214,140,0.9)'], [0.4, 'rgba(255,190,110,0.35)'], [1, 'rgba(255,190,110,0)']]);
    ctx.fillRect(0, 0, 128, 128);
  });
  canvasTex(scene, 'teaTin', 16, 14, (ctx) => {
    ctx.fillStyle = '#6f8f8c';
    ctx.fillRect(3, 3, 10, 10);
    ctx.fillStyle = '#e8b860';
    ctx.fillRect(3, 6, 10, 2);
    ctx.fillStyle = 'rgba(244,239,225,0.6)';
    ellipse(ctx, 8, 2, 4, 1.5);
    ctx.fill();
  });

  // stars for the stargazing sky
  canvasTex(scene, 'star', 24, 24, (ctx) => {
    ctx.fillStyle = radial(ctx, 12, 12, 12, [[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,246,220,0.95)'], [0.45, 'rgba(255,236,190,0.25)'], [1, 'rgba(255,236,190,0)']]);
    ctx.fillRect(0, 0, 24, 24);
    ctx.strokeStyle = 'rgba(255,250,235,0.5)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(12, 2); ctx.lineTo(12, 22);
    ctx.moveTo(2, 12); ctx.lineTo(22, 12);
    ctx.stroke();
  });
  canvasTex(scene, 'moon', 80, 80, (ctx) => {
    ctx.fillStyle = radial(ctx, 40, 40, 40, [[0, 'rgba(255,250,230,0.5)'], [1, 'rgba(255,250,230,0)']]);
    ctx.fillRect(0, 0, 80, 80);
    ctx.fillStyle = '#fbf6e6';
    ellipse(ctx, 40, 40, 18, 18);
    ctx.fill();
    ctx.fillStyle = 'rgba(200,195,175,0.5)';
    ellipse(ctx, 34, 36, 4, 3);
    ctx.fill();
    ellipse(ctx, 45, 46, 3, 2.4);
    ctx.fill();
    ellipse(ctx, 44, 33, 2, 2);
    ctx.fill();
  });
}
