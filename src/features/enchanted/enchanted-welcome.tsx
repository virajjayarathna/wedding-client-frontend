'use client';

import Image from 'next/image';
import { useReducedMotion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import { Butterflies } from './butterflies';
import { DOOR_CLOSED_SRC, DOOR_OPEN_SRC, OrdinalDate } from './ornaments';
import styles from './enchanted.module.css';

/** The walk to the door, the door swinging open and the light (CSS, 3.2s). */
const OPEN_MS = 3200;

/** Fireflies over the path: fixed positions so server and client agree. */
const FIREFLIES = [
  [12, 58, 0], [22, 72, 1.4], [8, 80, 2.6], [30, 46, 0.8], [18, 34, 3.1], [74, 62, 0.4], [86, 48, 1.9], [92, 70, 2.3],
  [66, 38, 3.4], [80, 30, 1.1], [44, 66, 2.8], [58, 76, 0.2], [36, 84, 1.7], [70, 86, 3.8], [52, 22, 2.1], [26, 20, 0.6],
] as const;

/** Petals drifting down past the couple. */
const PETALS = [
  [10, 0, 7.5], [28, 2.2, 9], [46, 4.1, 8], [64, 1.1, 10], [82, 3.3, 8.5], [92, 5.5, 9.5], [36, 6.4, 11], [72, 7.2, 9],
] as const;

interface EnchantedWelcomeProps {
  guestName: string;
  names: [string, string];
  weddingDate: string;
  /** Fired synchronously inside the tap: audio may only start from a gesture. */
  onOpen: () => void;
  /** Fired once, when the light has filled the screen. */
  onOpened: () => void;
}

/**
 * Welcome template 8, "Enchanted Door". The couple walk a lantern-lit path to
 * an arched door in a flowering tree at sunset. A tap: the words fall away,
 * we follow them up the path as the door swings open, its light floods the
 * screen, and the light is the ivory page of the invitation underneath. Same
 * contract as the other openings: music starts inside the tap, the handoff
 * runs once, reduced motion skips straight through, "Skip" ends it early.
 */
export function EnchantedWelcome({ guestName, names, weddingDate, onOpen, onOpened }: EnchantedWelcomeProps) {
  const reduced = useReducedMotion();
  const [entering, setEntering] = useState(false);
  const enteringRef = useRef(false);
  const doneRef = useRef(false);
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

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    window.clearTimeout(timerRef.current);
    onOpened();
  };

  const enter = () => {
    if (enteringRef.current) return; // double tap
    enteringRef.current = true;
    onOpen(); // first: browsers only allow audio inside the gesture
    if (reduced) {
      finish();
      return;
    }
    setEntering(true);
    timerRef.current = window.setTimeout(finish, OPEN_MS);
    try {
      navigator.vibrate?.([12, 90, 24]);
    } catch {
      /* some webviews throw instead of returning false */
    }
  };

  const long = names.join('').length > 22;

  return (
    <div className={cn(styles.tokens, styles.welcome)} data-entering={entering} role="dialog" aria-modal="true" aria-labelledby="enchanted-guest">
      <div aria-hidden="true" className={styles.scene}>
        <div className={styles.sceneWalk}>
          <Image src={DOOR_CLOSED_SRC} alt="" fill preload sizes="(min-width: 30rem) 30rem, 100vw" className={styles.sceneImage} />
          <Image src={DOOR_OPEN_SRC} alt="" fill sizes="(min-width: 30rem) 30rem, 100vw" className={cn(styles.sceneImage, styles.sceneOpen)} />
          <span className={styles.doorGlow} />
        </div>
        <span className={styles.sceneShade} />
        <span className={styles.fireflies}>
          {FIREFLIES.map(([left, top, delay], index) => (
            <i key={index} style={{ left: `${left}%`, top: `${top}%`, '--d': `${delay}s` } as CSSProperties} />
          ))}
        </span>
        <span className={styles.petals}>
          {PETALS.map(([left, delay, duration], index) => (
            <i key={index} style={{ left: `${left}%`, '--d': `${delay}s`, '--t': `${duration}s` } as CSSProperties} />
          ))}
        </span>
        <Butterflies count={4} mode="contained" className={styles.welcomeFlock} />
        <span className={styles.welcomeRule} />
        <span className={styles.flood} />
      </div>

      <p className={cn(styles.welcomeEyebrow, styles.eyebrowLight)}>An invitation</p>

      <div className={styles.welcomeCopy}>
        <h1 id="enchanted-guest" className={cn(styles.welcomeGuest, guestName.length > 28 && 'text-[1.15rem]')}>
          Dear {guestName},
        </h1>
        <p className={cn(styles.welcomeNames, long ? 'text-[clamp(1.9rem,8.6vw,2.4rem)]' : 'text-[clamp(2.5rem,12vw,3.25rem)]')}>
          <span className="[overflow-wrap:anywhere]">{names[0]}</span>
          <span className={styles.welcomeAmp}>&amp;</span>
          <span className="[overflow-wrap:anywhere]">{names[1]}</span>
        </p>
        <OrdinalDate iso={weddingDate} className={styles.welcomeDate} />
        <button type="button" onClick={enter} disabled={entering} className={cn(styles.gold, styles.enterButton)}>
          Tap to enter
        </button>
      </div>

      {entering && (
        <button type="button" onClick={finish} className={styles.skip}>
          Skip
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
