'use client';

import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { GoldSeal } from './ornaments';
import styles from './heirloom.module.css';

/** Seal lifts, flap opens (CSS, ~1.35s), then the whole envelope fades out. */
const OPEN_MS = 1500;
const EXIT_S = 0.8;

type Phase = 'ready' | 'opening' | 'leaving';

interface HeirloomWelcomeProps {
  guestName: string;
  /** Fired synchronously inside the tap — audio may only start from a gesture. */
  onOpen: () => void;
  /** Fired once, after the envelope has faded away. */
  onOpened: () => void;
}

/**
 * Welcome template 3 — "Golden Heirloom". A blush envelope held shut by a
 * scalloped gold seal; the seal is the button. Same contract as the other
 * openings: music starts in the tap, the handoff runs once, and reduced
 * motion skips straight to the invitation.
 */
export function HeirloomWelcome({ guestName, onOpen, onOpened }: HeirloomWelcomeProps) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>('ready');
  const phaseRef = useRef<Phase>('ready');
  const timerRef = useRef<number | undefined>(undefined);
  const handedOffRef = useRef(false);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const leave = () => {
    phaseRef.current = 'leaving';
    setPhase('leaving');
  };

  const open = () => {
    if (phaseRef.current !== 'ready') return; // double tap
    onOpen(); // first: browsers only allow audio inside the gesture
    if (reduced) {
      leave();
      return;
    }
    phaseRef.current = 'opening';
    setPhase('opening');
    timerRef.current = window.setTimeout(leave, OPEN_MS);
  };

  const handOff = () => {
    if (handedOffRef.current) return;
    handedOffRef.current = true;
    onOpened();
  };

  return (
    <AnimatePresence onExitComplete={handOff}>
      {phase !== 'leaving' && (
        <m.div
          key="heirloom-welcome"
          className={cn(styles.root, styles.welcome)}
          data-phase={phase}
          role="dialog"
          aria-modal="true"
          aria-labelledby="heirloom-guest"
          exit={{ opacity: 0, transition: { duration: reduced ? 0 : EXIT_S, ease: [0.65, 0, 0.35, 1] } }}
        >
          <div aria-hidden="true" className={styles.pocket} />
          <div aria-hidden="true" className={styles.flap}>
            <div className={styles.flapFace} />
            <svg className={styles.flapEdge} viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d="M0 80 L50 100 L100 80" fill="none" stroke="var(--border-strong)" strokeWidth="0.25" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>

          <button type="button" onClick={open} disabled={phase !== 'ready'} className={styles.sealButton}>
            <span className="sr-only">Open your invitation</span>
            <GoldSeal className="size-full" />
          </button>

          {/* CSS entrance (not JS): the guest's name paints from the server HTML. */}
          <div className={cn(styles.welcomeCopy, 'animate-in fade-in-0 slide-in-from-bottom-3 duration-1000 fill-mode-both')}>
            <h1 id="heirloom-guest" className={cn(styles.serifItalic, styles.accent, 'text-[clamp(1.45rem,6vw,1.9rem)] leading-snug text-balance [overflow-wrap:anywhere]')}>
              Dear {guestName}
            </h1>
            <p aria-hidden="true" className={cn(styles.caps, styles.pulse, 'mt-4')}>
              Tap the seal to open
            </p>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
