'use client';

import { useReducedMotion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { cn } from '@/lib/utils';
import { ArchCards, Envelope } from './envelope';
import { Petals, Silk, WaxSeal } from './ornaments';
import styles from './silk.module.css';

/** Seal cracks, flap swings, cards rise, envelope sinks, the silk turns to paper (CSS, 3.4s). */
const OPEN_MS = 3400;

interface SilkWelcomeProps {
  guestName: string;
  names: [string, string];
  weddingDate: string;
  /** Fired synchronously inside the tap: audio may only start from a gesture. */
  onOpen: () => void;
  /** Fired once, when the paper has covered the screen. */
  onOpened: () => void;
}

/**
 * Welcome template 9, "Sage & Silk". A sage envelope addressed to the guest
 * lies on white silk under a gold wax seal; it tilts a little under the
 * finger. Tap the seal: it cracks in two, the flap swings back, the two
 * arched cards rise out, the envelope sinks away and the silk turns into the
 * ivory paper of the invitation underneath. Same contract as the other
 * openings: music starts inside the tap, the handoff runs once, reduced
 * motion skips straight through, "Skip" ends it early.
 */
export function SilkWelcome({ guestName, names, weddingDate, onOpen, onOpened }: SilkWelcomeProps) {
  const reduced = useReducedMotion();
  const [opening, setOpening] = useState(false);
  const openingRef = useRef(false);
  const doneRef = useRef(false);
  const timerRef = useRef<number | undefined>(undefined);
  const stageRef = useRef<HTMLDivElement>(null);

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

  const open = () => {
    if (openingRef.current) return; // double tap
    openingRef.current = true;
    onOpen(); // first: browsers only allow audio inside the gesture
    if (reduced) {
      finish();
      return;
    }
    setOpening(true);
    timerRef.current = window.setTimeout(finish, OPEN_MS);
    try {
      navigator.vibrate?.([14, 70, 10]);
    } catch {
      /* some webviews throw instead of returning false */
    }
  };

  // The envelope leans towards the finger (written straight to CSS variables:
  // no re-render per pointer move).
  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage || reduced || openingRef.current) return;
    const box = stage.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    stage.style.setProperty('--tilt-x', `${(-y * 9).toFixed(2)}deg`);
    stage.style.setProperty('--tilt-y', `${(x * 12).toFixed(2)}deg`);
  };
  const untilt = () => {
    stageRef.current?.style.setProperty('--tilt-x', '0deg');
    stageRef.current?.style.setProperty('--tilt-y', '0deg');
  };

  const long = names.join('').length > 22;

  return (
    <div className={cn(styles.tokens, styles.welcome)} data-opening={opening} role="dialog" aria-modal="true" aria-labelledby="silk-guest">
      <Silk />
      <Petals className={styles.welcomePetals} />

      <div className={styles.welcomeHead}>
        <p className={styles.welcomeEyebrow}>You are invited</p>
        <p className={cn(styles.welcomeNames, long && styles.welcomeNamesLong)}>
          <span className="[overflow-wrap:anywhere]">{names[0]}</span>
          <span className={styles.welcomeAmp}>&amp;</span>
          <span className="[overflow-wrap:anywhere]">{names[1]}</span>
        </p>
      </div>

      <div ref={stageRef} className={styles.stage} onPointerMove={tilt} onPointerLeave={untilt} onPointerUp={untilt}>
        <div className={styles.stageFloat}>
          <Envelope
            className={styles.welcomeEnvelope}
            overlay={
              <>
                <h1 id="silk-guest" className={cn(styles.welcomeGuest, guestName.length > 26 && styles.welcomeGuestLong)}>
                  Dear {guestName}
                </h1>
                <button type="button" onClick={open} disabled={opening} aria-label="Tap the seal to open" className={styles.sealButton}>
                  <span aria-hidden="true" className={styles.sealHalo} />
                  <span aria-hidden="true" className={styles.seal}>
                    <span className={cn(styles.sealHalf, styles.sealHalfLeft)}>
                      <WaxSeal id="silk-seal-l" className={styles.sealArt} />
                    </span>
                    <span className={cn(styles.sealHalf, styles.sealHalfRight)}>
                      <WaxSeal id="silk-seal-r" className={styles.sealArt} />
                    </span>
                  </span>
                </button>
              </>
            }
          >
            <ArchCards names={names} weddingDate={weddingDate} />
          </Envelope>
          <span aria-hidden="true" className={styles.envelopeShadow} />
        </div>
      </div>

      <p aria-hidden="true" className={styles.welcomeHint}>
        Tap the seal to open
      </p>

      <span aria-hidden="true" className={styles.wash} />

      {opening && (
        <button type="button" onClick={finish} className={styles.skip}>
          Skip
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
