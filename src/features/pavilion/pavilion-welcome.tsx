'use client';

import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { LotusDivider, Medallion } from './ornaments';
import styles from './pavilion.module.css';

/** Medallion lifts (~0.5s), doors swing open (CSS, 0.38s delay + 1.3s), names linger, then fade. */
const OPEN_MS = 2300;
const EXIT_S = 0.75;

type Phase = 'ready' | 'opening' | 'leaving';

interface PavilionWelcomeProps {
  guestName: string;
  names: [string, string];
  monogram: string;
  /** Fired synchronously inside the tap — audio may only start from a gesture. */
  onOpen: () => void;
  /** Fired once, after the gatefold has faded away. */
  onOpened: () => void;
}

/**
 * Welcome template 4 — "Gilded Pavilion". A gatefold card whose two doors are
 * held shut by a lotus medallion; the medallion is the button. Tapping it
 * lifts the medallion away, swings both doors open onto the couple's names,
 * then hands off to the invitation. Same contract as templates 1–3: music
 * starts inside the tap, the handoff runs once, reduced motion skips ahead.
 */
export function PavilionWelcome({ guestName, names, monogram, onOpen, onOpened }: PavilionWelcomeProps) {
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
          key="pavilion-welcome"
          className={cn(styles.root, styles.welcome)}
          data-phase={phase}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pavilion-guest"
          exit={{ opacity: 0, scale: reduced ? 1 : 1.04, transition: { duration: reduced ? 0 : EXIT_S, ease: [0.65, 0, 0.35, 1] } }}
        >
          {/* Inside the gatefold: revealed as the doors part. */}
          <div aria-hidden="true" className={styles.inside}>
            <p className={styles.eyebrow}>Together with our families</p>
            <p className={cn(styles.display, 'text-[clamp(2.4rem,11vw,3.2rem)]')}>{names[0]}</p>
            <p className={cn(styles.script, 'text-[2.6rem]')}>&amp;</p>
            <p className={cn(styles.display, 'text-[clamp(2.4rem,11vw,3.2rem)]')}>{names[1]}</p>
            <LotusDivider className="mt-2" />
          </div>

          <div aria-hidden="true" className={cn(styles.door, styles.doorLeft)} />
          <div aria-hidden="true" className={cn(styles.door, styles.doorRight)} />
          <span aria-hidden="true" className={styles.seam} />

          <div className={cn(styles.welcomeTop, 'animate-in fade-in-0 duration-1000 fill-mode-both')}>
            <p className={styles.eyebrow}>You are invited</p>
          </div>

          <span aria-hidden="true" className={styles.halo} />
          <button type="button" onClick={open} disabled={phase !== 'ready'} className={styles.medallion}>
            <span className="sr-only">Open your invitation</span>
            <Medallion monogram={monogram} className="size-full" />
          </button>

          {/* CSS entrance (not JS): the guest's name paints from the server HTML. */}
          <div className={cn(styles.welcomeCopy, 'animate-in fade-in-0 slide-in-from-bottom-3 duration-1000 fill-mode-both')}>
            <h1 id="pavilion-guest" className={cn(styles.italic, 'text-[clamp(1.55rem,6.4vw,2rem)] leading-snug text-balance text-foreground [overflow-wrap:anywhere]')}>
              Dear {guestName}
            </h1>
            <p aria-hidden="true" className={cn(styles.caps, 'mt-4')}>
              Tap the medallion to open
            </p>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
