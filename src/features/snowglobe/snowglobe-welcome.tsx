'use client';

import Image from 'next/image';
import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { PINE_SRC, SnowGlobe, initials } from './ornaments';
import { gust } from './snowfall';
import styles from './snowglobe.module.css';

/** The globe is shaken, then we fall through the glass (CSS, 2.5s). */
const OPEN_MS = 2500;

interface SnowglobeWelcomeProps {
  guestName: string;
  /** Their initials are engraved on the globe's stand. */
  names: [string, string];
  /** Fired synchronously inside the tap: audio may only start from a gesture. */
  onOpen: () => void;
  /** Fired once, when the whiteout has cleared. */
  onOpened: () => void;
}

/**
 * Welcome template 7, "Winter Snow Globe". A globe holding a tiny chapel: tap
 * it and it shakes, the snow whirls up, and the screen falls through the
 * glass into that same valley, which is the invitation's hero waiting
 * underneath. Same contract as the other openings: music starts inside the
 * tap, the handoff runs once, reduced motion skips straight through.
 */
export function SnowglobeWelcome({ guestName, names, onOpen, onOpened }: SnowglobeWelcomeProps) {
  const reduced = useReducedMotion();
  const [shaken, setShaken] = useState(false);
  const shakenRef = useRef(false);
  const timerRef = useRef<number | undefined>(undefined);

  // The hero must sit at the top behind this screen: no scrolling until it's open.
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

  const shake = () => {
    if (shakenRef.current) return; // double tap
    shakenRef.current = true;
    onOpen(); // first: browsers only allow audio inside the gesture
    if (reduced) {
      onOpened();
      return;
    }
    setShaken(true);
    gust();
    timerRef.current = window.setTimeout(onOpened, OPEN_MS);
    try {
      navigator.vibrate?.([18, 70, 18, 70, 26]);
    } catch {
      /* some webviews throw instead of returning false */
    }
  };

  return (
    <div className={cn(styles.tokens, styles.welcome)} data-shaken={shaken} role="dialog" aria-modal="true" aria-labelledby="snowglobe-guest">
      <div aria-hidden="true" className={styles.backdrop}>
        <Image src={PINE_SRC} alt="" width={460} height={1000} sizes="14rem" className={cn(styles.welcomePine, styles.pineLeft)} />
        <Image src={PINE_SRC} alt="" width={460} height={1000} sizes="14rem" className={cn(styles.welcomePine, styles.pineRight)} />
        <svg viewBox="0 0 400 120" preserveAspectRatio="none" className={styles.welcomeDrift}>
          <defs>
            <linearGradient id="sg-drift-far" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--sg-drift-lit)' }} />
              <stop offset="0.5" style={{ stopColor: 'var(--sg-drift)' }} />
            </linearGradient>
            <linearGradient id="sg-drift" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--sg-drift-lit)' }} />
              <stop offset="1" style={{ stopColor: 'var(--sg-night)' }} />
            </linearGradient>
          </defs>
          <path d="M0 46 C 70 14, 130 22, 200 40 S 340 60, 400 26 V 121 H 0 Z" fill="url(#sg-drift-far)" />
          <path d="M0 84 C 60 58, 150 62, 230 80 S 350 92, 400 70 V 121 H 0 Z" fill="url(#sg-drift)" />
        </svg>
      </div>

      <div className={styles.welcomeCopy}>
        <p className="text-[1.0625rem]">An invitation for</p>
        <h1 id="snowglobe-guest" className={cn(styles.script, guestName.length > 26 ? 'text-[clamp(1.75rem,8vw,2.4rem)]' : 'text-[clamp(2.4rem,11vw,3.1rem)]', 'mt-1 [overflow-wrap:anywhere]')}>
          {guestName}
        </h1>
      </div>

      <button type="button" onClick={shake} disabled={shaken} className={styles.globeButton}>
        <span className={styles.dive}>
          <SnowGlobe monogram={initials(names)} priority className={styles.welcomeGlobe} />
        </span>
        <span className={styles.globeLabel}>Shake the snow globe</span>
      </button>

      <div aria-hidden="true" className={styles.whiteout} />
    </div>
  );
}
