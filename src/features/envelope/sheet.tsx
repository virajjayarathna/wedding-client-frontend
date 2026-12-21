'use client';

import type { CSSProperties, ReactNode } from 'react';
import { bendSheet, easePage, span, STRIPS } from './choreography';
import { play, usePlay } from './use-play';
import styles from './envelope.module.css';

interface SheetProps {
  /** When it turns, in seconds from the tap. */
  cue: readonly [from: number, to: number];
  playing: boolean;
  /** Which edge the sheet hangs from. */
  hinge: 'left' | 'right';
  /** Where the turned sheet comes to rest, in degrees. */
  rest?: number;
  /** 0 = limp paper, 1 = board. */
  stiffness?: number;
  /** Height over the table, shut and turned over, in px. */
  depth: readonly [shut: number, turned: number];
  /**
   * Cut the sheet into strips so it can bend. Off for the first paint: until
   * the page has settled it is one plain layer.
   */
  bending: boolean;
  className?: string;
  /** Drawn once per strip, so keep both faces light and free of ids. */
  front: ReactNode;
  back?: ReactNode;
}

/**
 * A sheet of paper that turns on one edge, like a page. It is cut into upright
 * strips, each hinged on the one before, so the paper bows as it goes over.
 * Without a `back` it is see-through (lace): the one face shows from both sides.
 */
export function Sheet({ cue, playing, hinge, rest = 180, stiffness = 0, depth, bending, className = '', front, back }: SheetProps) {
  const ref = usePlay<HTMLSpanElement>(playing, (sheet) => {
    const sign = hinge === 'left' ? -1 : 1;
    const turned = (t: number) => span(t, cue, easePage);
    const bend = (t: number) => bendSheet(turned(t), { rest, stiffness });
    const all = (part: string) => Array.from(sheet.querySelectorAll(`[data-part="${part}"]`));
    return [
      play(sheet, cue, (t) => ({ transform: `translateZ(${(depth[0] + (depth[1] - depth[0]) * turned(t)).toFixed(2)}px)` })),
      ...all('strip').map((strip, i) =>
        play(strip, cue, (t) => ({ transform: `rotateY(${(sign * (i === 0 ? bend(t).hinge : bend(t).curl)).toFixed(3)}deg)` })),
      ),
      ...all('shade').map((shade) => play(shade, cue, (t) => ({ opacity: bend(t).shade.toFixed(3) }))),
      ...all('lace').map((lace) => play(lace, cue, (t) => ({ filter: `brightness(${(1 - bend(t).shade * 0.28).toFixed(3)})` }))),
    ];
  });
  const count = bending ? STRIPS : 1;

  return (
    <span
      ref={ref}
      className={`${styles.sheet} ${className}`}
      data-hinge={hinge}
      style={{ '--strips': count, transform: `translateZ(${depth[0]}px)` } as CSSProperties}
    >
      <Strip index={0} count={count} front={front} back={back} />
    </span>
  );
}

function Strip({ index, count, front, back }: { index: number; count: number; front: ReactNode; back?: ReactNode }) {
  return (
    <span data-part="strip" className={styles.strip} data-first={index === 0 || undefined} style={{ '--i': index } as CSSProperties}>
      <Face part={back ? undefined : 'lace'}>{front}</Face>
      {back && <Face back>{back}</Face>}
      {index + 1 < count && <Strip index={index + 1} count={count} front={front} back={back} />}
    </span>
  );
}

function Face({ part, back, children }: { part?: 'lace'; back?: boolean; children: ReactNode }) {
  return (
    <span className={styles.face} data-part={part} data-back={back ? '' : undefined}>
      <span className={styles.slice}>
        {children}
        {!part && <span data-part="shade" className={styles.shade} />}
      </span>
    </span>
  );
}
