'use client';

import { AnimatePresence, m, useReducedMotion, type Transition } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import styles from './envelope.module.css';

interface EnvelopeWelcomeProps {
  guestName: string;
  /** The couple, in display order — written on the letter inside. */
  names: [string, string];
  /** Two letters for the wax seal, e.g. "RK". */
  monogram: string;
  /** Fired synchronously inside the tap — audio may only start from a gesture. */
  onOpen: () => void;
  /** Fired once the opening sequence has finished. */
  onOpened: () => void;
}

/**
 * idle → cracking (seal splits) → flap (flap swings up and over) → letter
 * (the letter rises out of the pocket) → handed over to the invitation.
 */
type Phase = 'idle' | 'opening';

const EASE: Transition['ease'] = [0.22, 1, 0.36, 1];
const FOLD: Transition['ease'] = [0.65, 0, 0.35, 1];
/** When the overlay hands over to the invitation, from the tap. */
const SEQUENCE_MS = 2700;

/**
 * The sealed envelope a guest taps to open their invitation.
 *
 * One object on a quiet sheet of stationery: the envelope, seen from the
 * back, held shut by the couple's wax seal. A tap cracks the seal in two,
 * the flap folds back over the top showing its patterned liner, and the
 * letter inside rises out of the pocket with the couple's names on it —
 * then the whole sheet lifts away onto the invitation.
 *
 * A real <button> (keyboard + screen reader). Under reduced motion it opens
 * at once with no sequence.
 */
export function EnvelopeWelcome({ guestName, names, monogram, onOpen, onOpened }: EnvelopeWelcomeProps) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>('idle');
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const open = () => {
    if (phase !== 'idle' || done) return;
    onOpen();
    if (reduced) {
      setDone(true);
      onOpened();
      return;
    }
    setPhase('opening');
    try {
      navigator.vibrate?.(18);
    } catch {
      /* not supported — fine */
    }
    timer.current = window.setTimeout(() => {
      setDone(true);
      onOpened();
    }, SEQUENCE_MS);
  };

  const opening = phase === 'opening';
  const [first, second] = names;

  return (
    <AnimatePresence>
      {!done && (
        <m.div
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="envelope-guest"
          exit={{ opacity: 0, transition: { duration: 0.9, ease: FOLD } }}
        >
          <span aria-hidden="true" className={styles.frame} />

          {/* CSS (not JS) entrance: the guest's name is the LCP element, so it
              must paint from the server HTML before hydration. */}
          <m.div
            className={styles.greeting}
            animate={opening ? { opacity: 0, y: -18 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: opening ? 0.9 : 0 }}
          >
            <p className={`${styles.couple} animate-in fade-in-0 duration-1000 fill-mode-both motion-reduce:animate-none`}>
              {first} <span className={styles.amp}>&amp;</span> {second}
            </p>
            <h1
              id="envelope-guest"
              className={`${styles.guest} animate-in fade-in-0 slide-in-from-bottom-3 duration-1000 fill-mode-both motion-reduce:animate-none`}
            >
              <span className={styles.guestLead}>A special invitation for</span>
              <span className={styles.guestName}>{guestName}</span>
            </h1>
          </m.div>

          <m.div
            className={styles.scene}
            // `initial` must not depend on reduced motion: the server can't
            // know it, and a mismatch costs the hydration of the whole page.
            initial={{ opacity: 0, y: 36, rotate: -2.5 }}
            animate={
              opening
                ? { opacity: 1, y: '18%', rotate: 0, scale: 0.94, transition: { delay: 1.75, duration: 0.9, ease: FOLD } }
                : {
                    opacity: 1,
                    y: 0,
                    rotate: 0,
                    scale: 1,
                    transition: reduced ? { duration: 0 } : { delay: 0.35, duration: 1.1, ease: EASE },
                  }
            }
          >
            <m.button
              type="button"
              onClick={open}
              disabled={opening}
              className={styles.envelope}
              whileHover={!opening && !reduced ? { y: -4 } : undefined}
              whileTap={!opening && !reduced ? { scale: 0.98 } : undefined}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            >
              {/* Accessible name; the envelope art (seal monogram, letter) is decorative. */}
              <span className="sr-only">Open your invitation</span>

              {/* Inside of the envelope: the patterned liner. */}
              <span aria-hidden="true" className={styles.back} />

              {/* The letter, tucked in the pocket until the flap is open. */}
              <m.span
                aria-hidden="true"
                className={styles.letter}
                initial={false}
                animate={opening ? { y: '-62%' } : { y: '0%' }}
                transition={{ delay: 1.05, duration: 1, ease: EASE }}
              >
                <span className={styles.letterRule} />
                <span className={styles.letterMonogram}>{monogram}</span>
                <span className={styles.letterLead}>You are invited to celebrate</span>
                <span className={styles.letterNames}>
                  {first} <span className={styles.amp}>&amp;</span> {second}
                </span>
              </m.span>

              {/* The pocket: three folded panels in front of the letter. */}
              <span aria-hidden="true" className={styles.pocket}>
                <span className={styles.pocketSide} data-side="left" />
                <span className={styles.pocketSide} data-side="right" />
                <span className={styles.pocketBottomWrap}>
                  <span className={styles.pocketBottom} />
                </span>
              </span>

              {/* The flap: paper outside, liner inside. It drops behind the
                  letter once it has folded past upright. */}
              <m.span
                aria-hidden="true"
                className={styles.flap}
                initial={false}
                animate={opening ? { rotateX: 180, zIndex: 1 } : { rotateX: 0, zIndex: 5 }}
                transition={{
                  rotateX: { delay: 0.45, duration: 0.85, ease: FOLD },
                  zIndex: { delay: opening ? 0.9 : 0 },
                }}
              >
                <span className={styles.flapOuter} />
                <span className={styles.flapInner} />
              </m.span>

              {/* The seal sits on the flap's tip; it cracks in two and falls away. */}
              <span aria-hidden="true" className={styles.sealSlot}>
                {/* Same markup on server and client (reduced motion hides it in CSS). */}
                {!opening && <span className={styles.sealPulse} />}
                <m.span
                  className={`${styles.sealHalf} ${styles.sealLeft}`}
                  initial={false}
                  animate={opening ? { x: -26, y: 34, rotate: -28, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
                  transition={{ duration: 0.65, ease: EASE, opacity: { delay: 0.25, duration: 0.4 } }}
                >
                  <Seal monogram={monogram} />
                </m.span>
                <m.span
                  className={`${styles.sealHalf} ${styles.sealRight}`}
                  initial={false}
                  animate={opening ? { x: 26, y: 40, rotate: 32, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
                  transition={{ duration: 0.65, ease: EASE, opacity: { delay: 0.25, duration: 0.4 } }}
                >
                  <Seal monogram={monogram} />
                </m.span>
              </span>
            </m.button>
            <span aria-hidden="true" className={styles.floorShadow} />
          </m.div>

          <m.p
            aria-hidden="true"
            className={`${styles.hint} animate-in fade-in-0 duration-1000 delay-1000 fill-mode-both motion-reduce:animate-none`}
            animate={{ opacity: opening ? 0 : 1 }}
            transition={{ duration: reduced ? 0 : 0.35 }}
          >
            <span className={styles.hintDot} />
            Tap the seal to open
          </m.p>
        </m.div>
      )}
    </AnimatePresence>
  );
}

/**
 * A wax seal: an irregular poured rim, a pressed inner ring and the
 * monogram. Rendered twice (one per half) and clipped, so the crack lines up.
 */
function Seal({ monogram }: { monogram: string }) {
  return (
    <span className={styles.seal}>
      <svg viewBox="0 0 100 100" className={styles.sealWax} aria-hidden="true">
        <path d="M50 3c6 0 9 4 14 5s10-1 13 3 2 9 6 12 9 4 10 9-2 9-1 14 5 9 3 14-7 6-9 11 0 11-4 14-9 1-13 4-6 8-11 9-8-3-13-3-9 4-14 2-5-7-9-10-11-2-13-6 1-10-2-14-9-5-10-10 3-8 3-13-5-9-3-14 7-5 10-9 0-11 4-14 9 0 13-3 6-8 11-9 8 3 13 3z" />
      </svg>
      <span className={styles.sealRing} />
      <span className={styles.sealLetter}>{monogram}</span>
    </span>
  );
}
