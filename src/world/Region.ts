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
  for (const b of r.blockers) if (pointInShape(b, x, y)) return false;
  return true;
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

/** Walk-step resolution: try full move, then axis-separated slides along blockers. */
export function resolveMove(r: RegionDef, x: number, y: number, dx: number, dy: number): { x: number; y: number } {
  if (isWalkable(r, x + dx, y + dy)) return { x: x + dx, y: y + dy };
  if (dx !== 0 && isWalkable(r, x + dx, y)) return { x: x + dx, y };
  if (dy !== 0 && isWalkable(r, x, y + dy)) return { x, y: y + dy };
  return { x, y };
}
