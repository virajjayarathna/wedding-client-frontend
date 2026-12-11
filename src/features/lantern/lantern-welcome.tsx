'use client';

import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Lantern } from './ornaments';
import styles from './lantern.module.css';

/** Flame catches, the light spreads and the lantern is drawn up out of frame (CSS, 2.2s). */
const OPEN_MS = 2200;

interface LanternWelcomeProps {
  guestName: string;
  /** Fired synchronously inside the tap: audio may only start from a gesture. */
  onOpen: () => void;
  /** Fired once, when the light has filled the screen. */
  onOpened: () => void;
}

/**
 * Welcome template 6, "Lantern Dusk". The invitation's own hero painting is
 * already on the page behind this screen; all the screen does is put it in
 * the dark. Tapping the lantern lights it, the light spreads until the whole
 * painting is lit, and the overlay goes, so there is no cut between opening
 * and invitation. Same contract as the other openings: music starts inside
 * the tap, the handoff runs once, reduced motion skips straight through.
 */
export function LanternWelcome({ guestName, onOpen, onOpened }: LanternWelcomeProps) {
  const reduced = useReducedMotion();
  const [lit, setLit] = useState(false);
  const litRef = useRef(false);
  const timerRef = useRef<number | undefined>(undefined);

  // The hero must sit at the top behind the dark: no scrolling until it's lit.
  useEffect(() => {
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = 'hidden';
    window.scrollTo({ top: 0, behavior: 'instant' });
    return () => {
      html.style.overflow = previous;
      window.clearTimeout(timerRef.current);
    };
  }, []);

  const light = () => {
    if (litRef.current) return; // double tap
    litRef.current = true;
    onOpen(); // first: browsers only allow audio inside the gesture
    if (reduced) {
      onOpened();
      return;
    }
    setLit(true);
    timerRef.current = window.setTimeout(onOpened, OPEN_MS);
    try {
      navigator.vibrate?.(14);
    } catch {
      /* some webviews throw instead of returning false */
    }
  };

  return (
    <div className={cn(styles.tokens, styles.welcome)} data-lit={lit} role="dialog" aria-modal="true" aria-labelledby="lantern-guest">
      <div aria-hidden="true" className={styles.veil} />
      <div aria-hidden="true" className={styles.bloom} />

      <button type="button" onClick={light} disabled={lit} className={styles.lanternButton}>
        <span aria-hidden="true" className={styles.pendulum}>
          <span className={styles.cord} />
          <span className={styles.lanternBox}>
            <span className={styles.ember} />
            <Lantern className={styles.welcomeLantern} />
          </span>
        </span>
        <span className={styles.lanternLabel}>Light the lantern</span>
      </button>

      <div className={styles.welcomeCopy}>
        <p className="text-[0.95rem]">An invitation for</p>
        <h1 id="lantern-guest" className={cn(styles.display, 'mt-1 text-[clamp(1.75rem,8vw,2.4rem)] text-inherit [overflow-wrap:anywhere]')}>
          {guestName}
        </h1>
      </div>
    </div>
  );
}
