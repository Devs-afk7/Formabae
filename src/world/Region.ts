/** Data shapes for explorable regions and pure walkability queries. */

export type BlockerTag = 'water' | 'tree' | 'wall' | 'rock' | 'puzzle' | 'building';

export type Shape =
  | { kind: 'rect'; x: number; y: number; w: number; h: number; tag: BlockerTag }
  | { kind: 'ellipse'; x: number; y: number; rx: number; ry: number; tag: BlockerTag };

export interface PropDef {
  type: string; // texture/prop kind, e.g. 'lily', 'tree', 'bench'
  x: number;
  y: number;
  scale?: number;
  variant?: number;
  /** optional interaction id handled by the interaction system */
  interact?: string;
}

export interface ExitDef {
  to: string; // region id
  /** edge rectangle that triggers the transition */
  x: number;
  y: number;
  w: number;
  h: number;
  /** where to arrive in the destination */
  arrive: { x: number; y: number };
  /** story flag required to pass, with a gentle line if not met */
  requires?: string;
  lockedLine?: string;
  /** interaction id to play when blocked (instead of lockedLine) */
  lockedConv?: string;
}

export interface RegionDef {
  id: string;
  name: string;
  width: number;
  height: number;
  spawn: { x: number; y: number };
  ground: string; // ground painter id
  blockers: Shape[];
  props: PropDef[];
  exits: ExitDef[];
  /** zones where chairs/camp may NOT be placed besides blockers */
  noRestZones?: Shape[];
  outdoor?: boolean;
  ambience?: string;
  /** y where the painted distant landscape ends and ground begins */
  horizon?: number;
  seed?: number;
  paths?: { points: [number, number][]; width: number }[];
  water?: { x: number; y: number; rx: number; ry: number }[];
  rivers?: { points: [number, number][]; width: number }[];
  /** walkable areas that override blockers (bridges, stepping paths) */
  bridges?: Shape[];
  scatter?: ScatterDef[];
  /** ground colours [near-horizon, foreground] and brush stroke colours */
  palette?: { base: [string, string]; strokes: string[] };
  backdrop?: 'mountains' | 'forest' | 'cliffs';
  /** x of a waterfall in the backdrop (cliffs) */
  fallsX?: number;
  /** forest canopy: soft dappled-light overlay */
  canopy?: boolean;
}

/** Deterministic forest: trees placed off paths/water with trunk blockers. */
export function plantForest(
  r: Omit<RegionDef, 'props' | 'blockers'> & { blockers: Shape[] },
  opts: { types: string[]; count: number; seed: number; clearings?: Shape[]; pathClearance?: number; trunk?: number },
  rng: () => number,
): { props: PropDef[]; blockers: Shape[] } {
  const props: PropDef[] = [];
  const blockers: Shape[] = [];
  const tmp: RegionDef = { ...r, props: [], blockers: [...r.blockers] } as RegionDef;
  const top = (r.horizon ?? 0) + 60;
  let tries = 0;
  while (props.length < opts.count && tries++ < opts.count * 10) {
    const x = rng() * r.width;
    const y = top + rng() * (r.height - top);
    if (!isWalkable(tmp, x, y)) continue;
    if (distToPaths(tmp, x, y) < (opts.pathClearance ?? 60)) continue;
    if ((opts.clearings ?? []).some((c) => pointInShape(c, x, y))) continue;
    if (props.some((p) => Math.hypot(p.x - x, p.y - y) < 70)) continue;
    const type = opts.types[Math.floor(rng() * opts.types.length)];
    props.push({ type, x, y, scale: 0.85 + rng() * 0.4 });
    const b: Shape = { kind: 'ellipse', x, y, rx: opts.trunk ?? 14, ry: 8, tag: 'tree' };
    blockers.push(b);
    tmp.blockers.push(b);
  }
  return { props, blockers };
}

export interface ScatterDef {
  type: string; // texture prefix, e.g. 'lily' -> lily0..lily{variants-1}
  variants: number;
  count: number;
  seed: number;
  area?: { x: number; y: number; w: number; h: number };
  scale?: [number, number];
  /** keep this far from paths (px) */
  pathClearance?: number;
  /** optional density mask: return 0..1 chance to keep */
  sway?: boolean;
}

const EDGE = 8;

export function pointInShape(s: Shape, x: number, y: number): boolean {
  if (s.kind === 'rect') return x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h;
  const dx = (x - s.x) / s.rx;
  const dy = (y - s.y) / s.ry;
  return dx * dx + dy * dy <= 1;
}

export function isWalkable(r: RegionDef, x: number, y: number): boolean {
  if (x < EDGE || y < EDGE || x > r.width - EDGE || y > r.height - EDGE) return false;
  for (const b of r.bridges ?? []) if (pointInShape(b, x, y)) return true;
  for (const b of r.blockers) if (pointInShape(b, x, y)) return false;
  return true;
}

/** Approximate a river centre-line with overlapping water ellipses for collision. */
export function riverBlockers(points: [number, number][], width: number): Shape[] {
  const out: Shape[] = [];
  const step = width * 0.4;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step));
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      out.push({ kind: 'ellipse', x: ax + (bx - ax) * t, y: ay + (by - ay) * t, rx: width / 2, ry: width / 2, tag: 'water' });
    }
  }
  return out;
}

/** Spiral search outward for the closest walkable point. */
export function nearestWalkable(r: RegionDef, x: number, y: number): { x: number; y: number } {
  if (isWalkable(r, x, y)) return { x, y };
  for (let radius = 8; radius < Math.max(r.width, r.height); radius += 8) {
    const steps = Math.max(12, Math.floor(radius / 4));
    let best: { x: number; y: number } | null = null;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const px = x + Math.cos(a) * radius;
      const py = y + Math.sin(a) * radius;
      if (isWalkable(r, px, py)) {
        best = { x: px, y: py };
        break;
      }
    }
    if (best) return best;
  }
  return { ...r.spawn };
}

function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** Distance from a point to the nearest footpath centre-line (Infinity if none). */
export function distToPaths(r: RegionDef, x: number, y: number): number {
  let best = Infinity;
  for (const p of r.paths ?? []) {
    for (let i = 0; i < p.points.length - 1; i++) {
      const [ax, ay] = p.points[i];
      const [bx, by] = p.points[i + 1];
      best = Math.min(best, distToSegment(x, y, ax, ay, bx, by) - p.width / 2);
    }
  }
  return best;
}

/** Deterministic placements for a scatter rule; skips blockers, paths and exits. */
export function scatterPoints(
  r: RegionDef,
  s: ScatterDef,
  rng: () => number,
): { x: number; y: number; variant: number; scale: number }[] {
  const area = s.area ?? { x: 0, y: r.horizon ?? 0, w: r.width, h: r.height - (r.horizon ?? 0) };
  const out: { x: number; y: number; variant: number; scale: number }[] = [];
  let tries = 0;
  while (out.length < s.count && tries < s.count * 6) {
    tries++;
    const x = area.x + rng() * area.w;
    const y = area.y + rng() * area.h;
    const variant = Math.floor(rng() * s.variants);
    const sc = s.scale ? s.scale[0] + rng() * (s.scale[1] - s.scale[0]) : 1;
    if (!isWalkable(r, x, y)) continue;
    if (distToPaths(r, x, y) < (s.pathClearance ?? 0)) continue;
    out.push({ x, y, variant, scale: sc });
  }
  return out;
}

/** Walk-step resolution: try full move, then axis-separated slides along blockers. */
export function resolveMove(r: RegionDef, x: number, y: number, dx: number, dy: number): { x: number; y: number } {
  if (isWalkable(r, x + dx, y + dy)) return { x: x + dx, y: y + dy };
  if (dx !== 0 && isWalkable(r, x + dx, y)) return { x: x + dx, y };
  if (dy !== 0 && isWalkable(r, x, y + dy)) return { x, y: y + dy };
  return { x, y };
}
