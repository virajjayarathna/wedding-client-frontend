'use client';

import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import styles from './envelope.module.css';

interface EnvelopeWelcomeProps {
  guestName: string;
  /** Two letters for the wax seal, e.g. "RK". */
  monogram: string;
  /** Fired synchronously inside the tap — audio may only start from a gesture. */
  onOpen: () => void;
  /** Fired once the opening sequence has finished. */
  onOpened: () => void;
}

const SEQUENCE_MS = 2400;

/**
 * The sealed envelope a guest taps to open their invitation. A real <button>
 * (keyboard + screen reader), and under reduced motion it opens immediately
 * with no flap/card animation.
 *
 * The greeting is flush left over the envelope, the guest's own name set
 * large; the envelope under it is the one centred object on the screen.
 */
export function EnvelopeWelcome({ guestName, monogram, onOpen, onOpened }: EnvelopeWelcomeProps) {
  const reduced = useReducedMotion();
  const [opening, setOpening] = useState(false);
  const [done, setDone] = useState(false);

  const open = () => {
    if (opening || done) return;
    onOpen();
    if (reduced) {
      setDone(true);
      onOpened();
      return;
    }
    setOpening(true);
    window.setTimeout(() => {
      setDone(true);
      onOpened();
    }, SEQUENCE_MS);
  };

  return (
    <AnimatePresence>
      {!done && (
        <m.div
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="envelope-guest"
          exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.7, ease: [0.65, 0, 0.35, 1] } }}
        >
          {/* CSS (not JS) entrance: the guest's name is the LCP element, so it
              must paint from the server HTML before hydration. */}
          <div className={`${styles.stage} animate-in fade-in-0 slide-in-from-bottom-4 duration-1000 fill-mode-both motion-reduce:animate-none`}>
            <h1 id="envelope-guest" className="border-t border-ornament/60 pt-6 text-foreground">
              <span className="block font-sans text-lg font-normal text-muted-foreground">A special invitation for</span>
              <span className="mt-2 block font-heading text-[clamp(2.25rem,10vw,3.75rem)] leading-[1.05]">{guestName}</span>
            </h1>
          </div>

          <m.button
            type="button"
            onClick={open}
            disabled={opening}
            className={`${styles.envelopeContainer} cursor-pointer rounded-md focus-visible:outline-offset-8`}
            whileTap={!opening && !reduced ? { scale: 0.97 } : undefined}
          >
            {/* Accessible name; the envelope art (incl. the seal monogram) is decorative. */}
            <span className="sr-only">Open your invitation</span>
            <span className={styles.envelopeBack} aria-hidden="true" />
            <m.span
              aria-hidden="true"
              className={styles.cardInside}
              animate={opening ? { y: '-80%', opacity: [1, 1, 0] } : { y: '0%' }}
              transition={{ duration: 1.2, delay: 0.5, ease: 'easeOut' }}
            >
              <span className={styles.cardInnerBorder} />
              <span className={styles.cardInitials}>{monogram}</span>
            </m.span>
            <span className={styles.envelopeFront} aria-hidden="true">
              <span className={styles.envelopeLeftFlap} />
              <span className={styles.envelopeRightFlap} />
              <span className={styles.envelopeBottomFlap} />
            </span>
            <m.span
              aria-hidden="true"
              className={styles.envelopeFlap}
              animate={opening ? { rotateX: 180, zIndex: 0 } : { rotateX: 0 }}
              transition={{ duration: 0.8, ease: 'easeInOut' }}
              style={{ transformOrigin: 'top', backfaceVisibility: 'hidden' }}
            >
              <span className={styles.envelopeFlapShape} />
              <span className={styles.waxSeal}>
                <span className={styles.waxSealInner}>
                  <span className={styles.waxSealLetter}>{monogram}</span>
                </span>
              </span>
            </m.span>
          </m.button>

          <m.p
            aria-hidden="true"
            className={styles.instructionText}
            animate={{ opacity: opening ? 0 : 1 }}
            transition={{ duration: reduced ? 0 : 0.4 }}
          >
            Tap to open
          </m.p>
        </m.div>
      )}
    </AnimatePresence>
  );
}
