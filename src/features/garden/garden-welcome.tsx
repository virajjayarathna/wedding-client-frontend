'use client';

import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Ornament } from '@/components/layout/ornament';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import styles from './garden.module.css';

/** Finished illustration: garden, floral arch and couple in one 1122x1402 WebP. */
export const GARDEN_ART_SRC = '/templates/garden/garden-arch.webp';

/**
 * Tap → petal → reframe → names (keyframe timeline in garden.module.css).
 * The names finish fading in at ~6.5s; the scene then holds them fully
 * visible for NAMES_HOLD_MS and hands off at ~8s. The hold is measured from
 * the names' own animationend, so a late first frame (slow phone, throttled
 * tab) can never cut it short. SAFETY_MS ends the sequence even if that
 * event never arrives.
 */
const NAMES_HOLD_MS = 1500;
const SAFETY_MS = 10_000;
const EXIT_S = 0.9;
/** Skip sits where "Open invitation" was: ignore it briefly so a double tap doesn't skip. */
const SKIP_GUARD_MS = 600;

type Phase = 'ready' | 'playing' | 'leaving';
type ArtState = 'loading' | 'ready' | 'failed';

interface GardenWelcomeProps {
  guestName: string;
  /** Already in ceremony order (coupleNames): bride first for WEDDING, groom first for HOME_COMING. */
  names: [string, string];
  isHomeComing: boolean;
  /** Fired synchronously inside the tap — audio may only start from a gesture. */
  onOpen: () => void;
  /** Fired once, after the scene has faded into the invitation hero. */
  onOpened: () => void;
}

/**
 * Welcome template 2 — "A Garden in Bloom". Same contract as EnvelopeWelcome:
 * a real "Open invitation" button that starts music in the tap, then a
 * finite 8s opening (petal, reframe to the couple, names) that hands off to
 * the invitation hero. Completion, "Skip animation", reduced motion and a
 * missing artwork all leave through the same `leave()`, and the handoff runs
 * once, after the exit fade.
 */
export function GardenWelcome({ guestName, names, isHomeComing, onOpen, onOpened }: GardenWelcomeProps) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>('ready');
  const [art, setArt] = useState<ArtState>('loading');
  const phaseRef = useRef<Phase>('ready');
  const timerRef = useRef<number | undefined>(undefined);
  const handedOffRef = useRef(false);
  const startedAtRef = useRef(0);
  const imgRef = useRef<HTMLImageElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);

  const leave = useCallback(() => {
    if (phaseRef.current === 'leaving') return;
    window.clearTimeout(timerRef.current);
    phaseRef.current = 'leaving';
    setPhase('leaving');
  }, []);

  const skip = () => {
    if (performance.now() - startedAtRef.current < SKIP_GUARD_MS) return;
    leave();
  };

  const handOff = () => {
    if (handedOffRef.current) return;
    handedOffRef.current = true;
    onOpened();
  };

  const open = () => {
    if (phaseRef.current !== 'ready') return; // double tap
    onOpen(); // first, before anything else: browsers only allow audio inside the gesture
    // Reduced motion, or artwork not there yet: straight to the invitation —
    // a guest never waits on a download.
    if (reduced || art !== 'ready') {
      leave();
      return;
    }
    phaseRef.current = 'playing';
    startedAtRef.current = performance.now();
    setPhase('playing');
    timerRef.current = window.setTimeout(leave, SAFETY_MS);
  };

  const namesShown = () => {
    if (phaseRef.current !== 'playing') return;
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(leave, NAMES_HOLD_MS);
  };

  // Pending timer never outlives the component.
  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  // Keyboard/screen-reader users land on Skip as soon as the sequence starts.
  useEffect(() => {
    if (phase === 'playing') skipRef.current?.focus({ preventScroll: true });
  }, [phase]);

  // Reduced motion switched on mid-sequence: stop and go to the invitation.
  useEffect(() => {
    if (reduced && phaseRef.current === 'playing') leave();
  }, [reduced, leave]);

  // The image can finish (or fail) before hydration attaches onLoad/onError.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) setArt(img.naturalWidth > 0 ? 'ready' : 'failed');
  }, []);

  const playing = phase === 'playing';
  const [first, second] = names;
  // Two long names would wrap to four lines of display script — step down.
  const longNames = first.length + second.length > 26;

  return (
    <AnimatePresence onExitComplete={handOff}>
      {phase !== 'leaving' && (
        <m.div
          key="garden"
          className={styles.overlay}
          data-phase={phase}
          role="dialog"
          aria-modal="true"
          aria-labelledby="garden-guest"
          exit={{ opacity: 0, transition: { duration: reduced ? 0 : EXIT_S, ease: [0.65, 0, 0.35, 1] } }}
        >
          <div className={styles.scene}>
            <div aria-hidden="true" className={styles.fallbackArch} />
            {art !== 'failed' && (
              <div aria-hidden="true" className={styles.art}>
                <Image
                  ref={imgRef}
                  src={GARDEN_ART_SRC}
                  alt=""
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(min-width: 768px) 60vw, 180vw"
                  className={styles.artImage}
                  onLoad={() => setArt('ready')}
                  onError={() => setArt('failed')}
                />
              </div>
            )}
            {art !== 'failed' && <div aria-hidden="true" className={styles.shade} />}

            {playing && (
              <>
                <div aria-hidden="true" className={styles.petals}>
                  <i className={cn(styles.petal, styles.leadPetal)} />
                  <i className={cn(styles.petal, styles.driftPetal, styles.driftOne)} />
                  <i className={cn(styles.petal, styles.driftPetal, styles.driftTwo)} />
                  <i className={cn(styles.petal, styles.driftPetal, styles.driftThree)} />
                </div>
                {/* Live text from the wedding record, in ceremony order. */}
                <p
                  className={cn(
                    styles.names,
                    'display-script text-white',
                    longNames
                      ? 'text-[clamp(2rem,8.5vw,3rem)] md:text-[clamp(2.25rem,3.6vw,3.25rem)]'
                      : 'text-[clamp(2.5rem,11vw,4.75rem)] md:text-[clamp(3rem,5vw,4.5rem)]',
                  )}
                  onAnimationEnd={(event) => {
                    if (event.target === event.currentTarget) namesShown();
                  }}
                >
                  <span>{first}</span> <span className="font-heading text-[0.5em] italic text-white/85">&amp;</span>{' '}
                  <span>{second}</span>
                </p>
              </>
            )}
          </div>

          <div
            className={cn(
              styles.panel,
              playing
                ? 'md:bg-card'
                : 'rounded-2xl bg-card/95 px-6 pb-6 pt-7 shadow-lifted backdrop-blur-sm md:rounded-none md:bg-card md:shadow-none',
            )}
          >
            {playing ? (
              <>
                <Ornament className="mb-6 hidden md:flex" />
                <Button ref={skipRef} type="button" variant="outline" onClick={skip} className="min-w-44">
                  Skip animation
                </Button>
              </>
            ) : (
              <div className="mx-auto flex w-full max-w-sm flex-col items-center animate-in fade-in-0 slide-in-from-bottom-3 duration-700 fill-mode-both">
                <p className="eyebrow mb-3">A special invitation for</p>
                <h1
                  id="garden-guest"
                  className="font-heading text-[clamp(1.55rem,6.5vw,2.5rem)] leading-tight text-balance text-foreground [overflow-wrap:anywhere]"
                >
                  {guestName}
                </h1>
                <Ornament className="my-4" />
                <p className="mb-5 max-w-[30ch] text-[0.95rem] text-muted-foreground">
                  {isHomeComing
                    ? 'Together with our families, we invite you to celebrate our homecoming in the garden.'
                    : 'Together with our families, we invite you to celebrate our wedding in the garden.'}
                </p>
                <Button type="button" size="lg" onClick={open} className="min-w-52">
                  Open invitation
                </Button>
              </div>
            )}
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
