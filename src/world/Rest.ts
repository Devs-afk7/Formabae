import { isWalkable, pointInShape, type RegionDef, type Shape } from './Region';

/**
 * Where the foldable chairs or a little camp may go. Pure, so the
 * rules are tested: not in water or walls (or on their edges), not in
 * puzzle areas, not blocking an exit, outdoors only.
 */
export type RestKind = 'chairs' | 'camp';
export type RestProblem = 'water' | 'blocked' | 'puzzle' | 'exit' | 'indoors' | null;

const FOOTPRINT: Record<RestKind, { rx: number; ry: number }> = {
  chairs: { rx: 32, ry: 20 },
  camp: { rx: 92, ry: 80 },
};

function inWater(r: RegionDef, x: number, y: number) {
  return r.blockers.some((b) => b.tag === 'water' && pointInShape(b, x, y));
}

function expand(s: Shape, by: number): Shape {
  return s.kind === 'rect'
    ? { ...s, x: s.x - by, y: s.y - by, w: s.w + by * 2, h: s.h + by * 2 }
    : { ...s, rx: s.rx + by, ry: s.ry + by };
}

export function restSpotProblem(r: RegionDef, x: number, y: number, kind: RestKind): RestProblem {
  if (r.outdoor === false) return 'indoors';
  const { rx, ry } = FOOTPRINT[kind];
  const samples: [number, number][] = [[x, y]];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    samples.push([x + Math.cos(a) * rx, y + Math.sin(a) * ry]);
  }
  for (const [sx, sy] of samples) if (inWater(r, sx, sy)) return 'water';
  for (const [sx, sy] of samples) if (!isWalkable(r, sx, sy)) return 'blocked';
  for (const z of r.noRestZones ?? []) if (pointInShape(expand(z, rx * 0.5), x, y)) return 'puzzle';
  for (const e of r.exits) {
    const zone: Shape = { kind: 'rect', x: e.x - rx - 60, y: e.y - ry - 60, w: e.w + (rx + 60) * 2, h: e.h + (ry + 60) * 2, tag: 'wall' };
    if (pointInShape(zone, x, y)) return 'exit';
  }
  return null;
}

/** Nearest valid spot around a point (spiral search), or null if none nearby. */
export function findRestSpot(r: RegionDef, x: number, y: number, kind: RestKind, maxDist = 600) {
  if (!restSpotProblem(r, x, y, kind)) return { x, y };
  for (let rad = 16; rad <= maxDist; rad += 16) {
    const steps = Math.max(10, Math.floor(rad / 6));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (!restSpotProblem(r, px, py, kind)) return { x: px, y: py };
    }
  }
  return null;
}

export const REST_PROBLEM_TEXT: Record<Exclude<RestProblem, null>, string> = {
  water: 'Too close to the water. Somewhere drier?',
  blocked: 'Not enough room here.',
  puzzle: 'Better not here; there\'s something to figure out nearby.',
  exit: 'That would block the path.',
  indoors: 'Not indoors. Let\'s find somewhere with a view.',
};
