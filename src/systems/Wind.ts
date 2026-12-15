import Phaser from 'phaser';

/**
 * A single wind field shared by every swaying thing, so gusts visibly
 * roll across the whole field in waves.
 */
export function windAt(x: number, y: number, t: number): number {
  const gust = Math.sin(t * 0.35 - x * 0.0016) * 0.5 + 0.5; // slow travelling gust band
  return (
    Math.sin(t * 1.25 + x * 0.006 + y * 0.002) * (0.35 + gust * 0.65) +
    Math.sin(t * 2.9 + x * 0.019 + y * 0.011) * 0.18
  );
}

export class WindSystem {
  private items: Phaser.GameObjects.Image[] = [];
  strength = 1;

  add(img: Phaser.GameObjects.Image, amount = 0.11) {
    img.setData('sway', amount);
    this.items.push(img);
  }

  update(timeMs: number, view: Phaser.Geom.Rectangle, reducedMotion: boolean) {
    const t = timeMs / 1000;
    const k = reducedMotion ? 0.25 : this.strength;
    const pad = 80;
    for (const it of this.items) {
      if (it.x < view.x - pad || it.x > view.right + pad || it.y < view.y - pad || it.y > view.bottom + pad * 2) continue;
      it.rotation = windAt(it.x, it.y, t) * (it.getData('sway') as number) * k;
    }
  }
}
