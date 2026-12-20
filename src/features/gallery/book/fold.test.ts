import { describe, expect, it } from 'vitest';
import { clipHalfPlane, cornerAt, foldPage, toClipPath, type FoldInput, type Point } from './fold';

const page: FoldInput = { width: 300, height: 400, progress: 0.5, lift: 0.3, top: false };

const area = (polygon: Point[]) =>
  Math.abs(
    polygon.reduce((sum, a, i) => {
      const b = polygon[(i + 1) % polygon.length];
      return sum + a.x * b.y - b.x * a.y;
    }, 0),
  ) / 2;

/** Apply a CSS matrix() to a point on the back page, whose left edge is at x = -width. */
function place(matrix: string, local: Point, width: number): Point {
  const [a, b, c, d, e, f] = (matrix.match(/-?[\d.]+/g) ?? []).map(Number);
  const x = local.x - width;
  return { x: a * x + c * local.y + e, y: b * x + d * local.y + f };
}

describe('foldPage', () => {
  it('has no crease while the page lies flat on either side', () => {
    expect(foldPage({ ...page, progress: 0 })).toBeNull();
    expect(foldPage({ ...page, progress: 1 })).toBeNull();
  });

  it('has no crease before the page has been measured', () => {
    expect(foldPage({ ...page, width: 0 })).toBeNull();
  });

  it('loses no paper: what leaves the front is on the flap', () => {
    for (const progress of [0.05, 0.2, 0.5, 0.8, 0.95]) {
      const fold = foldPage({ ...page, progress })!;
      expect(area(fold.front) + area(fold.flap)).toBeCloseTo(300 * 400, 0);
    }
  });

  it('carries the corner of the flap to where the corner is', () => {
    for (const top of [false, true]) {
      for (const progress of [0.1, 0.45, 0.9]) {
        const input = { ...page, progress, top };
        const at = place(foldPage(input)!.flapMatrix, { x: 0, y: top ? 0 : 400 }, 300);
        const corner = cornerAt(input);
        expect(at.x).toBeCloseTo(corner.x, 1);
        expect(at.y).toBeCloseTo(corner.y, 1);
      }
    }
  });

  it('never tears the page off the spine', () => {
    for (let progress = 0.02; progress < 1; progress += 0.02) {
      for (const lift of [0, 0.3, 0.8]) {
        for (const top of [false, true]) {
          const { front } = foldPage({ ...page, progress, lift, top })!;
          const spine = front.filter((p) => p.x < 0.01).map((p) => p.y);
          expect(Math.min(...spine)).toBeCloseTo(0);
          expect(Math.max(...spine)).toBeCloseTo(400);
        }
      }
    }
  });
});

describe('clipHalfPlane', () => {
  it('keeps the side the normal points to', () => {
    const square = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }];
    expect(area(clipHalfPlane(square, { x: 4, y: 0 }, { x: -1, y: 0 }))).toBeCloseTo(40);
  });
});

describe('toClipPath', () => {
  it('clips everything away when there is nothing left to show', () => {
    expect(toClipPath([])).toBe('polygon(0 0)');
  });
});
