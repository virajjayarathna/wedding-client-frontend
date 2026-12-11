'use client';

import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import { haptic } from './fx';
import { WaxSeal } from './ornaments';
import styles from './crimson.module.css';

/** Seal cracks, flap lifts (CSS, ~1.4s), then the whole envelope dissolves. */
const OPEN_MS = 1650;
const EXIT_S = 0.9;

type Phase = 'ready' | 'opening' | 'leaving';

const MOTES = Array.from({ length: 9 }, (_, index) => ({
  left: (index * 41 + 11) % 100,
  size: 3 + ((index * 5) % 4),
  dur: 9 + ((index * 3) % 6),
  delay: -((index * 1.9) % 11),
  sway: ((index % 2 === 0 ? 1 : -1) * (14 + ((index * 9) % 30))),
}));

const CRUMBS = Array.from({ length: 10 }, (_, index) => {
  const angle = (index / 10) * Math.PI * 2 + 0.3;
  const reach = 80 + ((index * 23) % 70);
  return {
    s: 6 + ((index * 7) % 8),
    dx: Math.round(Math.cos(angle) * reach),
    dy: Math.round(Math.sin(angle) * reach * 0.8 + 40),
    rot: (index % 2 ? 1 : -1) * (90 + index * 40),
  };
});

interface CrimsonWelcomeProps {
  guestName: string;
  /** Fired synchronously inside the tap — audio may only start from a gesture. */
  onOpen: () => void;
  /** Fired once, after the envelope has dissolved. */
  onOpened: () => void;
}

/**
 * Welcome template 5 — "Crimson Seal". A linen envelope held shut by a red
 * wax seal. Tapping the seal cracks it in two, wax crumbs scatter, a pulse of
 * gold light spills out as the flap lifts, and the envelope dissolves into the
 * invitation. Same contract as the other openings: music starts inside the
 * tap, the handoff runs once, and reduced motion skips straight through.
 */
export function CrimsonWelcome({ guestName, onOpen, onOpened }: CrimsonWelcomeProps) {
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
    haptic([16, 50, 12]);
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
          key="crimson-welcome"
          className={cn(styles.root, styles.welcome)}
          data-phase={phase}
          role="dialog"
          aria-modal="true"
          aria-labelledby="crimson-guest"
          exit={{ opacity: 0, scale: reduced ? 1 : 1.05, transition: { duration: reduced ? 0 : EXIT_S, ease: [0.65, 0, 0.35, 1] } }}
        >
          <div aria-hidden="true" className={styles.pocket} />
          <div aria-hidden="true" className={styles.light} />
          {MOTES.map((mote, index) => (
            <span
              key={index}
              aria-hidden="true"
              className={styles.mote}
              style={{ '--left': `${mote.left}%`, '--size': `${mote.size}px`, '--dur': `${mote.dur}s`, '--delay': `${mote.delay}s`, '--sway': `${mote.sway}px` } as CSSProperties}
            />
          ))}

          <div aria-hidden="true" className={styles.flap}>
            <div className={styles.flapFace} />
            <svg className={styles.flapEdge} viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d="M0 80 L50 100 L100 80" fill="none" style={{ stroke: 'var(--cr-gold)' }} strokeWidth="1" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>

          <div className={styles.sealStage}>
            <span aria-hidden="true" className={styles.sealHalo} />
            <span aria-hidden="true" className={styles.ring} />
            <span aria-hidden="true" className={styles.ring} />
            <span aria-hidden="true" className={styles.ring} />

            <button type="button" onClick={open} disabled={phase !== 'ready'} className={styles.sealButton}>
              <span className="sr-only">Open your invitation</span>
              <span aria-hidden="true" className={styles.sealWhole}>
                <WaxSeal className="size-full" />
                <span className={styles.sealSheen} />
              </span>
              <span aria-hidden="true" className={styles.half} data-side="left">
                <WaxSeal className="size-full" />
              </span>
              <span aria-hidden="true" className={styles.half} data-side="right">
                <WaxSeal className="size-full" />
              </span>
              {CRUMBS.map((crumb, index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  className={styles.crumb}
                  style={{ '--s': `${crumb.s}px`, '--dx': `${crumb.dx}px`, '--dy': `${crumb.dy}px`, '--rot': `${crumb.rot}deg` } as CSSProperties}
                />
              ))}
            </button>
          </div>

          {/* CSS entrance (not JS): the guest's name paints from the server HTML. */}
          <div className={styles.welcomeCopy}>
            <h1 id="crimson-guest" className={cn(styles.serifItalic, styles.accent, 'text-[clamp(1.45rem,6vw,1.9rem)] leading-snug text-balance [overflow-wrap:anywhere]')}>
              <Letters text={`Dear ${guestName}`} />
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

/** Letters fade up one by one (pure CSS); the heading keeps its plain text for screen readers. */
function Letters({ text }: { text: string }) {
  // Each word's first-letter index, so the stagger runs across the whole line.
  const words = text.split(' ').map((word, wordIndex, all) => ({
    word,
    start: all.slice(0, wordIndex).reduce((total, previous) => total + previous.length + 1, 0),
  }));
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map(({ word, start }, wordIndex) => (
          <span key={wordIndex}>
            <span className="inline-block whitespace-nowrap">
              {Array.from(word).map((char, charIndex) => (
                <span key={charIndex} className={styles.welcomeLetter} style={{ '--i': start + charIndex } as CSSProperties}>
                  {char}
                </span>
              ))}
            </span>
            {wordIndex < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </>
  );
}
