/**
 * The opening, as one timeline.
 *
 * Every moving part is a function of the same clock (seconds since the tap),
 * read through `span`, so the whole sequence can be retimed here and never
 * drifts apart; use-play.ts samples those functions into keyframes. Order: the pocket folds down with the seal on it, the
 * two lace gates turn out like pages, the booklet's cover and leaves turn one
 * after another, and the last page comes up to fill the screen.
 */

type Span = readonly [from: number, to: number];

export const CUES = {
  press: [0, 0.4],
  greeting: [0.15, 0.85],
  pocket: [0.3, 1.4],
  gateLeft: [0.95, 2.2],
  gateRight: [1.1, 2.35],
  approach: [0.9, 2.7],
  cover: [1.9, 3.15],
  leafOne: [2.25, 3.45],
  leafTwo: [2.55, 3.75],
  dive: [4.1, 5.1],
  wash: [4.4, 5],
} as const satisfies Record<string, Span>;

/** When the opening hands over to the invitation, in seconds. */
export const DURATION = 5.1;

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const easeOut = (t: number) => 1 - (1 - t) ** 3;
/** Paper being turned: slow to leave, quick through the air, long soft landing. */
export const easePage = (t: number) => {
  const s = t ** 0.9;
  return s * s * s * (s * (s * 6 - 15) + 10);
};

/** How far through a cue the clock is, 0–1, eased. */
export function span(clock: number, [from, to]: Span, ease: (t: number) => number = easeInOut): number {
  const t = Math.min(Math.max((clock - from) / (to - from), 0), 1);
  return ease(t);
}

/** Strips a sheet is cut into so that it can bend. */
export const STRIPS = 8;

export interface Bend {
  /** Angle at the hinge, in degrees. */
  hinge: number;
  /** Extra angle from each strip to the next, in degrees. */
  curl: number;
  /** 0–1, strongest with the sheet edge-on. */
  shade: number;
}

/**
 * The shape of a sheet part-way through its turn. The free edge leads while it
 * is being lifted and trails as it falls; in between the paper is straight.
 * No strip ever goes under the table at either end.
 */
export function bendSheet(progress: number, { rest = 180, stiffness = 0 } = {}): Bend {
  const p = Math.min(Math.max(progress, 0), 1);
  const bow = Math.sin(2 * Math.PI * p) * (1 - stiffness);
  const most = 78 / (STRIPS - 1);
  let curl = bow * most;
  let hinge = rest * p;
  // Lifting: part of the turn is in the curl, so the hinge lags behind.
  if (curl > 0) hinge -= Math.min(hinge * 0.55, curl * (STRIPS - 1) * 0.5);
  // Falling: the free edge may trail, but never back down the side it came from.
  else curl = Math.max(curl, Math.min(0, -(hinge - rest * 0.35) / (STRIPS - 1)));
  return { hinge, curl, shade: Math.sin(Math.PI * p) };
}

/** Keyframes per second when a function of the clock is sampled. */
const RATE = 24;

/** A function of the clock as evenly spaced keyframes from `from` to `to`. */
export function sample([from, to]: Span, frame: (clock: number) => Keyframe): Keyframe[] {
  const steps = Math.max(2, Math.ceil((to - from) * RATE));
  return Array.from({ length: steps + 1 }, (_, i) => frame(from + ((to - from) * i) / steps));
}
