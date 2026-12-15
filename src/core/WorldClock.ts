/**
 * Pure time-of-day maths. Rendering reads `lightingAt(hour)` every frame,
 * so light changes continuously instead of swapping static backgrounds.
 */

export type DayPhase = 'dawn' | 'morning' | 'afternoon' | 'golden' | 'sunset' | 'evening' | 'night';

export function normaliseHour(h: number): number {
  const r = h % 24;
  return r < 0 ? r + 24 : r === 0 ? 0 : r;
}

export function phaseOf(hour: number): DayPhase {
  const h = normaliseHour(hour);
  if (h >= 5 && h < 7) return 'dawn';
  if (h >= 7 && h < 12) return 'morning';
  if (h >= 12 && h < 16.5) return 'afternoon';
  if (h >= 16.5 && h < 18) return 'golden';
  if (h >= 18 && h < 19.25) return 'sunset';
  if (h >= 19.25 && h < 21.5) return 'evening';
  return 'night';
}

export interface Lighting {
  /** multiply tint for the whole world (0xRRGGBB) */
  tint: number;
  /** 0 = full daylight, 1 = deepest night */
  darkness: number;
  /** sky gradient top/bottom colours */
  sky: [number, number];
  /** 0..1 warmth for golden glow overlays */
  warmth: number;
  /** 0..1 visibility of stars */
  stars: number;
}

interface Key {
  h: number;
  tint: number;
  darkness: number;
  skyTop: number;
  skyBottom: number;
  warmth: number;
  stars: number;
}

// Keyframes around the clock; the last wraps to the first.
const KEYS: Key[] = [
  { h: 0, tint: 0x5a6a8f, darkness: 0.72, skyTop: 0x0b1326, skyBottom: 0x1d2b46, warmth: 0, stars: 1 },
  { h: 4.5, tint: 0x5f6c90, darkness: 0.68, skyTop: 0x101a32, skyBottom: 0x2a3654, warmth: 0, stars: 0.9 },
  { h: 6, tint: 0xd9b7b3, darkness: 0.3, skyTop: 0x5f7aa6, skyBottom: 0xf2c3a6, warmth: 0.45, stars: 0.15 },
  { h: 8, tint: 0xfff4e6, darkness: 0.06, skyTop: 0x8fb3cf, skyBottom: 0xe9efe4, warmth: 0.1, stars: 0 },
  { h: 12.5, tint: 0xffffff, darkness: 0, skyTop: 0x7fa9c6, skyBottom: 0xe6efe8, warmth: 0, stars: 0 },
  { h: 16, tint: 0xfff4e2, darkness: 0.03, skyTop: 0x88a9c0, skyBottom: 0xf3e6c8, warmth: 0.35, stars: 0 },
  { h: 17.5, tint: 0xffe6bd, darkness: 0.08, skyTop: 0x9aa9bf, skyBottom: 0xf6c98a, warmth: 0.85, stars: 0 },
  { h: 18.6, tint: 0xf6bfa0, darkness: 0.22, skyTop: 0x6b6f9a, skyBottom: 0xf0a37a, warmth: 1, stars: 0.05 },
  { h: 20, tint: 0x8a86ad, darkness: 0.48, skyTop: 0x262c55, skyBottom: 0x6e5f86, warmth: 0.25, stars: 0.55 },
  { h: 22, tint: 0x606e95, darkness: 0.66, skyTop: 0x0f1830, skyBottom: 0x26324f, warmth: 0, stars: 0.95 },
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function lerpColor(a: number, b: number, t: number): number {
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(lerp(ar, br, t)) << 16) | (Math.round(lerp(ag, bg, t)) << 8) | Math.round(lerp(ab, bb, t));
}

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

export function lightingAt(hour: number): Lighting {
  const h = normaliseHour(hour);
  let i = KEYS.length - 1;
  for (let k = 0; k < KEYS.length; k++) if (KEYS[k].h <= h) i = k;
  const a = KEYS[i];
  const b = KEYS[(i + 1) % KEYS.length];
  const span = (b.h <= a.h ? b.h + 24 : b.h) - a.h;
  const t = smooth(Math.min(1, Math.max(0, (h - a.h) / span)));
  return {
    tint: lerpColor(a.tint, b.tint, t),
    darkness: lerp(a.darkness, b.darkness, t),
    sky: [lerpColor(a.skyTop, b.skyTop, t), lerpColor(a.skyBottom, b.skyBottom, t)],
    warmth: lerp(a.warmth, b.warmth, t),
    stars: lerp(a.stars, b.stars, t),
  };
}

/** How many in-game hours pass per real second while time flows. 1 day is about 24 min. */
export const HOURS_PER_SECOND = 1 / 60;
