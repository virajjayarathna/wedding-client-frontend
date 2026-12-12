'use client';

import { useCallback, useRef, useState } from 'react';

/**
 * Page turning: how many leaves are turned over (0 = closed on the front
 * cover, `max` = finished), moved by tapping a side, swiping, the arrow keys
 * or the buttons under the album. A swipe either clears the threshold and
 * turns one page, or it doesn't and nothing moves.
 */

const DRAG_SLOP = 6;
const SWIPE_PX = 40;

export interface PageTurn {
  turned: number;
  goTo: (i: number) => void;
  next: () => void;
  prev: () => void;
  /** True once a gesture has moved far enough to count as a swipe, not a tap. */
  draggedRef: React.RefObject<boolean>;
  handlers: {
    onPointerDown: (e: React.PointerEvent) => void;
    onPointerMove: (e: React.PointerEvent) => void;
    onPointerUp: (e: React.PointerEvent) => void;
    onPointerCancel: () => void;
    onKeyDown: (e: React.KeyboardEvent) => void;
  };
}

const clamp = (v: number, hi: number) => (v < 0 ? 0 : v > hi ? hi : v);

export function useSpreadNav(max: number): PageTurn {
  const [rawTurned, setTurned] = useState(0);
  // The page count changes with the layout (phone ↔ spread); stay in range.
  const turned = clamp(rawTurned, max);

  const goTo = useCallback((i: number) => setTurned(clamp(i, max)), [max]);
  const step = useCallback((by: number) => setTurned((t) => clamp(clamp(t, max) + by, max)), [max]);
  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);

  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const draggedRef = useRef(false);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    draggedRef.current = false;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || draggedRef.current) return;
    if (Math.abs(e.clientX - d.x) >= DRAG_SLOP) draggedRef.current = true;
  }, []);

  const onPointerUp = useCallback(
    (e: React.PointerEvent) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      drag.current = null;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) next();
        else prev();
      } else if (Math.abs(dx) < DRAG_SLOP) {
        // Not a swipe — let the click handler treat it as a tap.
        draggedRef.current = false;
      }
    },
    [next, prev],
  );

  const onPointerCancel = useCallback(() => {
    drag.current = null;
  }, []);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        prev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        goTo(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goTo(max);
      }
    },
    [next, prev, goTo, max],
  );

  return {
    turned,
    goTo,
    next,
    prev,
    draggedRef,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onKeyDown },
  };
}
