import { normaliseHour } from './WorldClock';

/** Hour everyone wakes up after sleeping at camp. */
export const WAKE_HOUR = 6.4;

/**
 * Where shadows fall. The sun rises in the east (right of the map) and sets
 * in the west, so morning shadows point west (−x) and evening ones east.
 * At night the moon gives faint, short shadows.
 */
export function shadowAt(hour: number): { dx: number; stretch: number; alpha: number } {
  const h = normaliseHour(hour);
  // sun angle: -1 at 6h (east), 0 at 12.5h, +1 at 19h (west)
  const t = Math.max(-1, Math.min(1, (h - 12.5) / 6.5));
  const day = h > 5.5 && h < 19.5;
  // smooth fade between day and moonlight around dawn/dusk
  const dayness = Math.max(0, Math.min(1, Math.min((h - 5) / 1.5, (20 - h) / 1.5)));
  const sunDx = -t * -14; // morning (t<0) → dx<0 (west); evening → dx>0 (east)
  const moonDx = 4;
  const dx = sunDx * dayness + moonDx * (1 - dayness);
  return {
    dx,
    stretch: 1 + Math.abs(t) * 0.9 * dayness,
    alpha: day ? 0.12 + 0.12 * dayness : 0.08,
  };
}

/** How a night's sleep at camp plays out. Always ends at WAKE_HOUR. */
export function sleepPlan(hour: number): { wakeHour: number; hoursAsleep: number; nextDay: boolean } {
  const h = normaliseHour(hour);
  if (h < WAKE_HOUR) return { wakeHour: WAKE_HOUR, hoursAsleep: WAKE_HOUR - h, nextDay: false };
  return { wakeHour: WAKE_HOUR, hoursAsleep: 24 - h + WAKE_HOUR, nextDay: true };
}
