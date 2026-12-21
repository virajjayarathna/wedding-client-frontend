'use client';

import { useLayoutEffect, useEffect, useRef, type RefObject } from 'react';
import { sample } from './choreography';

type Cue = readonly [from: number, to: number];

/** Start `frame` (a function of the clock, in seconds) on an element as a native animation. */
export function play(element: Element, cue: Cue, frame: (clock: number) => Keyframe): Animation | undefined {
  const [from, to] = cue;
  return element.animate?.(sample(cue, frame), { delay: from * 1000, duration: (to - from) * 1000, fill: 'both' });
}

// useLayoutEffect warns when rendered on the server, where there is nothing to play anyway.
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Runs `start` with the element once `playing` turns true. The animations it
 * returns use transform, opacity and filter only, so the browser runs them off
 * the main thread: a slow phone busy with the page underneath still turns the
 * paper smoothly.
 */
export function usePlay<T extends Element>(playing: boolean, start: (element: T) => (Animation | undefined)[]): RefObject<T | null> {
  const ref = useRef<T>(null);
  const latest = useRef(start);
  useBrowserLayoutEffect(() => {
    latest.current = start;
  });
  useBrowserLayoutEffect(() => {
    if (!playing || !ref.current) return;
    const running = latest.current(ref.current);
    return () => running.forEach((animation) => animation?.cancel());
  }, [playing]);
  return ref;
}
