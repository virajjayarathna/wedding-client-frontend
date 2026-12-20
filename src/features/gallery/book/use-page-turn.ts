'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { animate, motionValue, type AnimationPlaybackControls, type MotionValue } from 'framer-motion';

/**
 * Page turning: how many leaves are turned over (0 = closed on the front
 * cover, `count` = finished), and where each leaf is on its way across.
 *
 * A page can be dragged by the finger and let go — past a point, or with a
 * flick, it finishes its turn; otherwise it falls back. Tapping a side, the
 * arrow keys and the buttons turn it on their own. Any turn can be caught and
 * taken back halfway. With a mouse, the corner under the pointer curls up.
 */

const DRAG_SLOP = 6;
/** A flick this fast (px/ms) turns the page however little it has moved. */
const FLICK = 0.25;
/** How far over a slowly dragged page has to be before it goes on by itself: a fifth of its width. */
const COMMIT = 0.2;
/** Under reduced motion nothing follows the finger: this far is a swipe. */
const SWIPE_PX = 40;

const PAGE_SECONDS = 1.05;
const COVER_SECONDS = 1.3;
const BOARD_GAP = 0.55;
const LIFT = 0.3;
/** How far a curled corner, or a cover nudged by the pointer, has turned. */
const PEEK_PAGE = 0.13;
const PEEK_COVER = 0.07;
/** The size of the corner that answers to the pointer, as a share of the page width. */
const CORNER = 0.24;

const FROM_REST = [0.4, 0.05, 0.25, 1] as const;
const IN_FLIGHT = [0.2, 0.65, 0.3, 1] as const;

export interface LeafMotion {
  /** 0 = flat on the right, 1 = flat on the left. */
  progress: MotionValue<number>;
  /** How high the corner arcs. See fold.ts. */
  lift: MotionValue<number>;
  /** Turned by its top corner. */
  top: MotionValue<boolean>;
}

interface Options {
  /** For each leaf, whether it is a board (swings) rather than paper (folds). */
  rigid: boolean[];
  spread: boolean;
  reduced: boolean;
}

interface Drag {
  id: number;
  x: number;
  y: number;
  page: number;
  top: boolean;
  /** 0 until the finger has shown which way it is going. */
  direction: -1 | 0 | 1;
  /** The leaf in hand; -1 when there is none to turn that way. */
  leaf: number;
  startCos: number;
  lastX: number;
  lastT: number;
  velocity: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const flat = (progress: number) => progress < 0.001 || progress > 0.999;

export function usePageTurn({ rigid, spread, reduced }: Options) {
  const count = rigid.length;
  const [rawTurned, setTurned] = useState(0);
  // The page count changes with the layout (phone ↔ spread); stay in range.
  const turned = clamp(rawTurned, 0, count);

  const leaves = useMemo<LeafMotion[]>(
    () => rigid.map(() => ({ progress: motionValue(0), lift: motionValue(LIFT), top: motionValue(false) })),
    [rigid],
  );

  const targets = useRef<{ of: LeafMotion[]; at: number[] } | null>(null);
  const runs = useRef(new Map<number, AnimationPlaybackControls[]>());
  const drag = useRef<Drag | null>(null);
  const peek = useRef<number | null>(null);
  const hinted = useRef(false);
  /** True once a gesture has moved far enough to be a drag, not a tap. */
  const draggedRef = useRef(false);

  const stop = useCallback((i: number) => {
    runs.current.get(i)?.forEach((run) => run.stop());
    runs.current.delete(i);
  }, []);

  /** Let a leaf go: it travels the rest of the way to the side it belongs on. */
  const settle = useCallback(
    (i: number, target: number, delay = 0) => {
      const leaf = leaves[i];
      stop(i);
      const from = leaf.progress.get();
      const distance = Math.abs(target - from);
      if (reduced || distance < 0.001) {
        leaf.progress.set(target);
        return;
      }
      const atRest = flat(from);
      if (atRest) leaf.lift.set(LIFT);
      const options = {
        duration: (rigid[i] ? COVER_SECONDS : PAGE_SECONDS) * (0.4 + 0.6 * distance),
        delay,
        ease: atRest ? FROM_REST : IN_FLIGHT,
      };
      runs.current.set(i, [animate(leaf.progress, target, options), animate(leaf.lift, LIFT, options)]);
    },
    [leaves, reduced, rigid, stop],
  );

  useEffect(() => {
    const want = leaves.map((_, i) => (i < turned ? 1 : 0));
    const known = targets.current;
    targets.current = { of: leaves, at: want };
    if (known?.of !== leaves) {
      // A new set of leaves (first render, or the layout changed): just be there.
      leaves.forEach((leaf, i) => {
        stop(i);
        leaf.progress.set(want[i]);
      });
      return;
    }
    const moving = want.flatMap((at, i) => (at !== known.at[i] ? [i] : []));
    if (moving.length === 0) return;
    if (want[moving[0]] === 0) moving.reverse();
    if (peek.current !== null && moving.includes(peek.current)) peek.current = null;
    // Several pages at once riffle past one after the other.
    // A board waits for the pages before it, and they for a board, or it
    // would sweep through paper still in the air.
    const gap = Math.min(0.11, 0.7 / moving.length);
    let delay = 0;
    moving.forEach((i, order) => {
      if (order > 0) delay += rigid[i] || rigid[moving[order - 1]] ? BOARD_GAP : gap;
      settle(i, want[i], delay);
    });
  }, [leaves, rigid, turned, settle, stop]);

  useEffect(() => {
    const running = runs.current;
    return () => running.forEach((list) => list.forEach((run) => run.stop()));
  }, []);

  // The first time the album is opened, the corner of the page curls up once
  // to show that it can be pulled.
  useEffect(() => {
    if (reduced || turned !== 1 || hinted.current || rigid[1] !== false) return;
    const timer = setTimeout(() => {
      hinted.current = true;
      const leaf = leaves[1];
      if (drag.current || peek.current !== null || leaf.progress.get() !== 0) return;
      leaf.top.set(false);
      leaf.lift.set(LIFT);
      runs.current.set(1, [
        animate(leaf.progress, [0, PEEK_PAGE * 1.25, 0], { duration: 1.5, times: [0, 0.45, 1], ease: 'easeInOut' }),
      ]);
    }, 1500);
    return () => clearTimeout(timer);
  }, [leaves, reduced, rigid, turned]);

  const goTo = useCallback((i: number) => setTurned(clamp(i, 0, count)), [count]);
  const step = useCallback((by: number) => setTurned((t) => clamp(clamp(t, 0, count) + by, 0, count)), [count]);
  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);

  /** Pick which corner a resting page will turn by. */
  const holdBy = useCallback(
    (i: number, top: boolean) => {
      const leaf = leaves[i];
      if (leaf && flat(leaf.progress.get())) leaf.top.set(top);
    },
    [leaves],
  );

  const dropPeek = useCallback(() => {
    const i = peek.current;
    if (i === null) return;
    peek.current = null;
    if (targets.current) settle(i, targets.current.at[i]);
  }, [settle]);

  /** The leaf whose corner (or cover) is under the pointer, if any. */
  const leafUnder = (fx: number, y: number, page: number, height: number): number | null => {
    if (turned === 0) return 0;
    if (turned === count) return spread ? count - 1 : null;
    if (Math.min(y, height - y) > CORNER * page) return null;
    const fromRight = (1 - fx) * (spread ? 2 : 1);
    if (fromRight < CORNER) return turned;
    return spread && fx * 2 < CORNER ? turned - 1 : null;
  };

  const onHover = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const inside = e.clientX >= rect.left && e.clientX <= rect.right && y >= 0 && y <= rect.height;
    const i = inside
      ? leafUnder((e.clientX - rect.left) / rect.width, y, rect.width / (spread ? 2 : 1), rect.height)
      : null;
    if (i === peek.current) return;
    dropPeek();
    if (i === null) return;
    const leaf = leaves[i];
    const at = leaf.progress.get();
    if (!flat(at)) return;
    peek.current = i;
    holdBy(i, y < rect.height / 2);
    leaf.lift.set(LIFT);
    const by = rigid[i] ? PEEK_COVER : PEEK_PAGE;
    stop(i);
    runs.current.set(i, [animate(leaf.progress, at < 0.5 ? by : 1 - by, { duration: 0.45, ease: IN_FLIGHT })]);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    draggedRef.current = false;
    if (e.button !== 0 || drag.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      page: rect.width / (spread ? 2 : 1),
      top: e.clientY - rect.top < rect.height / 2,
      direction: 0,
      leaf: -1,
      startCos: 1,
      lastX: e.clientX,
      lastT: e.timeStamp,
      velocity: 0,
    };
  };

  /** The finger has shown which way it is going: take hold of that page. */
  const grab = (d: Drag, e: React.PointerEvent, direction: -1 | 1) => {
    draggedRef.current = true;
    hinted.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    d.direction = direction;
    const leaf = direction === 1 ? turned : turned - 1;
    d.leaf = leaf >= 0 && leaf < count ? leaf : -1;
    if (d.leaf < 0 || reduced) return;
    d.x = e.clientX;
    if (peek.current !== null && peek.current !== d.leaf) dropPeek();
    peek.current = null;
    stop(d.leaf);
    holdBy(d.leaf, d.top);
    d.startCos = Math.cos(Math.PI * leaves[d.leaf].progress.get());
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) {
      if (e.pointerType === 'mouse' && !reduced) onHover(e);
      return;
    }
    if (d.id !== e.pointerId) return;

    if (d.direction === 0) {
      const dx = e.clientX - d.x;
      if (Math.abs(dx) < DRAG_SLOP) return;
      grab(d, e, dx < 0 ? 1 : -1);
    }

    const dt = e.timeStamp - d.lastT;
    if (dt > 0) {
      d.velocity = d.velocity * 0.4 + ((e.clientX - d.lastX) / dt) * 0.6;
      d.lastX = e.clientX;
      d.lastT = e.timeStamp;
    }
    if (d.leaf < 0 || reduced) return;

    const leaf = leaves[d.leaf];
    // The corner stays under the finger. On a phone a page coming back is off
    // the screen but for its crease, so there it is the crease that does.
    const gain = !spread && d.direction === -1 ? 2 : 1;
    const cos = clamp(d.startCos + (gain * (e.clientX - d.x)) / d.page, -1, 1);
    const up = ((e.clientY - d.y) / d.page) * (leaf.top.get() ? 1 : -1);
    leaf.progress.set(Math.acos(cos) / Math.PI);
    leaf.lift.set(clamp(LIFT + up, 0.03, 0.8));
  };

  const release = (e: React.PointerEvent, cancelled: boolean) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (d.leaf < 0) return;
    const forward = d.direction === 1;
    // A finger that stopped before letting go is not flicking.
    const velocity = e.timeStamp - d.lastT > 80 ? 0 : -d.velocity * d.direction;
    const at = leaves[d.leaf].progress.get();
    const swiped = (d.x - e.clientX) * d.direction >= SWIPE_PX ? 1 : 0;
    const travelled = reduced ? swiped : forward ? at : 1 - at;
    const turns = !cancelled && velocity > -FLICK && (velocity > FLICK || travelled > COMMIT);
    if (turns) goTo(forward ? d.leaf + 1 : d.leaf);
    else settle(d.leaf, forward ? 0 : 1);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') next();
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') prev();
    else if (e.key === 'Home') goTo(0);
    else if (e.key === 'End') goTo(count);
    else return;
    e.preventDefault();
  };

  return {
    turned,
    leaves,
    goTo,
    next,
    prev,
    holdBy,
    draggedRef,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (e: React.PointerEvent) => release(e, false),
      onPointerCancel: (e: React.PointerEvent) => release(e, true),
      onPointerLeave: () => {
        if (!drag.current) dropPeek();
      },
      onKeyDown,
    },
  };
}
