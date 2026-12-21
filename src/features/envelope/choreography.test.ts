import { describe, expect, it } from 'vitest';
import { bendSheet, CUES, DURATION, easePage, span, STRIPS } from './choreography';

describe('span', () => {
  it('holds before and after its cue', () => {
    expect(span(0, [1, 2])).toBe(0);
    expect(span(1.5, [1, 2])).toBeCloseTo(0.5);
    expect(span(9, [1, 2])).toBe(1);
  });

  it('eases pages from rest to rest without going backwards', () => {
    expect(easePage(0)).toBe(0);
    expect(easePage(1)).toBeCloseTo(1);
    let last = 0;
    for (let t = 0; t <= 1; t += 0.02) {
      expect(easePage(t)).toBeGreaterThanOrEqual(last);
      last = easePage(t);
    }
  });
});

describe('cues', () => {
  it('all finish by the hand-over', () => {
    for (const [from, to] of Object.values(CUES)) {
      expect(from).toBeLessThan(to);
      expect(to).toBeLessThanOrEqual(DURATION);
    }
  });

  it('clears each layer before the one beneath it turns', () => {
    const half = ([from, to]: readonly [number, number]) => (from + to) / 2;
    expect(half(CUES.pocket)).toBeLessThanOrEqual(CUES.gateLeft[0]);
    expect(half(CUES.gateRight)).toBeLessThanOrEqual(CUES.cover[0]);
    expect(CUES.leafTwo[1]).toBeLessThan(CUES.dive[0]);
  });
});

describe('bendSheet', () => {
  it('lies flat at both ends', () => {
    expect(bendSheet(0)).toMatchObject({ hinge: 0, curl: 0, shade: 0 });
    const end = bendSheet(1, { rest: 176 });
    expect(end.hinge).toBeCloseTo(176);
    expect(end.curl).toBeCloseTo(0);
  });

  it('never bends any strip through the table', () => {
    for (let p = 0; p <= 1; p += 0.01) {
      const { hinge, curl } = bendSheet(p);
      for (let i = 0; i < STRIPS; i++) {
        const angle = hinge + curl * i;
        expect(angle).toBeGreaterThanOrEqual(-1e-9);
        expect(angle).toBeLessThanOrEqual(180 + 1e-9);
      }
    }
  });

  it('leads with the free edge on the way up and trails it on the way down', () => {
    expect(bendSheet(0.25).curl).toBeGreaterThan(0);
    expect(bendSheet(0.75).curl).toBeLessThan(0);
  });
});
