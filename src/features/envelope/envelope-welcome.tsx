'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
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
        <motion.div
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="envelope-guest"
          exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.7, ease: [0.65, 0, 0.35, 1] } }}
        >
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto flex w-full max-w-2xl flex-col items-center px-6 text-center"
          >
            <div className={styles.vintageOrnament} aria-hidden="true" />
            <p className="eyebrow mb-4">A special invitation for</p>
            <h1 id="envelope-guest" className="mb-6 px-4 font-heading text-[clamp(1.75rem,7vw,3rem)] text-foreground">
              {guestName}
            </h1>
            <div className={styles.vintageDivider} aria-hidden="true" />
          </motion.div>

          <motion.button
            type="button"
            onClick={open}
            disabled={opening}
            aria-label="Open your invitation"
            className={`${styles.envelopeContainer} cursor-pointer rounded-md focus-visible:outline-offset-8`}
            whileTap={!opening && !reduced ? { scale: 0.97 } : undefined}
            animate={!opening && !reduced ? { y: [0, -8, 0], transition: { repeat: Infinity, duration: 3.2, ease: 'easeInOut' } } : { y: 0 }}
          >
            <span className={styles.envelopeBack} aria-hidden="true" />
            <motion.span
              aria-hidden="true"
              className={styles.cardInside}
              animate={opening ? { y: '-80%', opacity: [1, 1, 0] } : { y: '0%' }}
              transition={{ duration: 1.2, delay: 0.5, ease: 'easeOut' }}
            >
              <span className={styles.cardInnerBorder} />
              <span className={styles.cardInitials}>✦</span>
            </motion.span>
            <span className={styles.envelopeFront} aria-hidden="true">
              <span className={styles.envelopeLeftFlap} />
              <span className={styles.envelopeRightFlap} />
              <span className={styles.envelopeBottomFlap} />
            </span>
            <motion.span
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
            </motion.span>
          </motion.button>

          <motion.p
            aria-hidden="true"
            className={styles.instructionText}
            animate={{ opacity: opening ? 0 : reduced ? 0.8 : [0.45, 0.9, 0.45] }}
            transition={reduced ? { duration: 0 } : { repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
          >
            Tap to open
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
