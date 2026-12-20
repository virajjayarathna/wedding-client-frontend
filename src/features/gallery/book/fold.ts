/**
 * The geometry of a turning page.
 *
 * A soft page turns by its corner. Wherever the corner has got to, the paper
 * creases along the line halfway between there and where the corner started:
 * everything on the spine's side of the crease still lies flat, everything
 * past it is folded over and shows its back. That is all this file works out —
 * which part of the front is left, and where the folded flap lies.
 *
 * Coordinates are pixels on the right-hand page, origin at the top of the
 * spine, x away from it. A page that has fully turned lies at x < 0.
 */

export interface Point {
  x: number;
  y: number;
}

export interface FoldInput {
  width: number;
  height: number;
  /** 0 = flat on the right, 1 = flat on the left. */
  progress: number;
  /** How high the corner arcs on its way over, as a share of the page width. 0–1. */
  lift: number;
  /** Turned by the top corner instead of the bottom one. */
  top: boolean;
}

export interface Fold {
  /** What is left of the front, in page coordinates. */
  front: Point[];
  /** The folded part, in the back page's own coordinates (its left edge is the free edge). */
  flap: Point[];
  /** Puts the back page where the flap lies; origin at the top of the spine. */
  flapMatrix: string;
  /** Lay a strip along the crease: over the flap, over the front, over the page underneath. */
  flapStrip: string;
  frontStrip: string;
  castStrip: string;
  /** How much of the free edge has left the page, 0–1, for its shadow. */
  edge: number;
}

/** Strips are drawn this big and scaled into place. Must match `.strip` in the CSS. */
export const STRIP = { width: 100, length: 2000 };

/** The part of a polygon on the side of a line that `normal` points to. */
export function clipHalfPlane(polygon: Point[], on: Point, normal: Point): Point[] {
  const side = (p: Point) => (p.x - on.x) * normal.x + (p.y - on.y) * normal.y;
  const out: Point[] = [];
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length];
    const sa = side(a);
    const sb = side(b);
    if (sa >= 0) out.push(a);
    if (sa >= 0 !== sb >= 0) {
      const t = sa / (sa - sb);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  });
  return out;
}

/** Where the turning corner is. It never strays further from the spine than the paper reaches. */
export function cornerAt({ width, height, progress, lift, top }: FoldInput): Point {
  const angle = Math.PI * progress;
  const rise = Math.min(Math.max(lift, 0), 1) * width * Math.sin(angle);
  return { x: width * Math.cos(angle), y: top ? rise : height - rise };
}

const n = (v: number) => Number(v.toFixed(5));

/** Strip whose near edge runs along the crease and which reaches `reach` px along `dir`. */
function strip(at: Point, dir: Point, reach: number): string {
  const s = reach / STRIP.width;
  const half = STRIP.length / 2;
  // The strip's own y axis runs along the crease: dir turned a quarter.
  return `matrix(${n(dir.x * s)}, ${n(dir.y * s)}, ${n(-dir.y)}, ${n(dir.x)}, ${n(at.x + dir.y * half)}, ${n(at.y - dir.x * half)})`;
}

/** Null when the page lies flat on either side: there is no crease to draw. */
export function foldPage(input: FoldInput): Fold | null {
  const { width, height, progress, top } = input;
  if (!width || !height || progress <= 0.001 || progress >= 0.999) return null;

  const from: Point = { x: width, y: top ? 0 : height };
  const to = cornerAt(input);
  const travel = Math.hypot(to.x - from.x, to.y - from.y);
  const normal: Point = { x: (to.x - from.x) / travel, y: (to.y - from.y) / travel };
  const middle: Point = { x: (to.x + from.x) / 2, y: (to.y + from.y) / 2 };
  const past: Point = { x: -normal.x, y: -normal.y };

  const page: Point[] = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ];
  const front = clipHalfPlane(page, middle, normal);
  const folded = clipHalfPlane(page, middle, past);
  // The back of the sheet is printed the other way round.
  const mirror = (p: Point): Point => ({ x: width - p.x, y: p.y });

  // Mirror over the spine (front to back), then over the crease.
  const d = middle.x * normal.x + middle.y * normal.y;
  const { x: nx, y: ny } = normal;
  const flapMatrix = `matrix(${n(2 * nx * nx - 1)}, ${n(2 * nx * ny)}, ${n(-2 * nx * ny)}, ${n(1 - 2 * ny * ny)}, ${n(2 * d * nx)}, ${n(2 * d * ny)})`;

  const depth = travel / 2;
  const onEdge = folded.filter((p) => p.x > width - 0.01).map((p) => p.y);
  const edge = onEdge.length > 1 ? (Math.max(...onEdge) - Math.min(...onEdge)) / height : 0;

  return {
    front,
    flap: folded.map(mirror),
    flapMatrix,
    flapStrip: strip(mirror(middle), { x: normal.x, y: -normal.y }, Math.min(depth, width * 0.6)),
    frontStrip: strip(middle, normal, Math.min(depth * 0.6, width * 0.22)),
    castStrip: strip(middle, past, Math.min(depth * 0.9, width * 0.4)),
    edge,
  };
}

export function toClipPath(polygon: Point[]): string {
  if (polygon.length < 3) return 'polygon(0 0)';
  return `polygon(${polygon.map((p) => `${n(p.x)}px ${n(p.y)}px`).join(', ')})`;
}
