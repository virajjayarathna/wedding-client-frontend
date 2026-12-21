'use client';

import { AnimatePresence, m, useReducedMotion, useSpring } from 'framer-motion';
import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import { preload } from 'react-dom';
import { formatLongDate } from '@/lib/format';
import { CUES, DURATION, easeOut, easePage, span } from './choreography';
import { Air, Table } from './scenery';
import { Sheet } from './sheet';
import { play, usePlay } from './use-play';
import styles from './envelope.module.css';

interface EnvelopeWelcomeProps {
  guestName: string;
  /** The couple, in display order — written on the last page of the booklet. */
  names: [string, string];
  /** Two letters for the wax seal, e.g. "RK". */
  monogram: string;
  weddingDate: string;
  /** Fired synchronously inside the tap — audio may only start from a gesture. */
  onOpen: () => void;
  /** Fired once the opening sequence has finished. */
  onOpened: () => void;
}

/** How far the envelope leans towards a finger or the mouse, in degrees. */
const LEAN = 5;

/**
 * The envelope a guest taps to open their invitation: lace gates over a small
 * booklet, held shut by a paper pocket and the couple's wax seal, lying on a
 * marble table among roses.
 *
 * A tap opens it the way a book opens. The pocket folds down with the seal on
 * it, each lace gate turns out on its own edge and bends like paper, then the
 * booklet's cover and leaves turn one after another to the page with the
 * couple's names, which comes up to fill the screen and becomes the invitation.
 * The timing is all in choreography.ts.
 *
 * A real <button> (keyboard + screen reader). Under reduced motion it opens
 * at once with no sequence; otherwise "Skip" ends it early.
 */
export function EnvelopeWelcome({ guestName, names, monogram, weddingDate, onOpen, onOpened }: EnvelopeWelcomeProps) {
  preload('/templates/envelope/lace.webp', { as: 'image', fetchPriority: 'high' });
  preload('/templates/envelope/seal.webp', { as: 'image', fetchPriority: 'high' });
  preload('/templates/envelope/letter-roses.webp', { as: 'image' });
  preload('/templates/envelope/letter-roses-foot.webp', { as: 'image' });

  const reduced = useReducedMotion();
  /** Sheets are cut into strips shortly after the first paint, so the tap has nothing left to build. */
  const [ready, setReady] = useState(false);
  const [opening, setOpening] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const finished = useRef(false);

  useEffect(() => {
    if (reduced) return;
    const id = window.setTimeout(() => setReady(true), 1500);
    return () => window.clearTimeout(id);
  }, [reduced]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    window.clearTimeout(timer.current);
    setDone(true);
    onOpened();
  };

  const open = () => {
    if (opening || done) return;
    onOpen();
    if (reduced) {
      finish();
      return;
    }
    settle();
    setOpening(true);
    try {
      navigator.vibrate?.(18);
    } catch {
      /* not supported — fine */
    }
    timer.current = window.setTimeout(finish, DURATION * 1000);
  };

  // The envelope leans towards the pointer while it is still shut.
  const leanX = useSpring(0, { stiffness: 90, damping: 18 });
  const leanY = useSpring(0, { stiffness: 90, damping: 18 });
  const lean = (event: PointerEvent) => {
    if (reduced || opening) return;
    leanY.set((event.clientX / window.innerWidth - 0.5) * 2 * LEAN);
    leanX.set((0.5 - event.clientY / window.innerHeight) * 2 * LEAN);
  };
  const settle = () => {
    leanX.set(0);
    leanY.set(0);
  };

  const greeting = usePlay<HTMLDivElement>(opening, (el) => [
    play(el, CUES.greeting, (t) => ({
      opacity: 1 - span(t, CUES.greeting),
      transform: `translateY(${-22 * span(t, CUES.greeting)}px)`,
    })),
  ]);
  const seal = usePlay<HTMLSpanElement>(opening, (el) => [
    play(el, CUES.press, (t) => ({ transform: `scale(${1 - 0.07 * Math.sin(Math.PI * span(t, CUES.press, easeOut))})` })),
  ]);
  // The hint's lift stays frozen where the tap caught it (up to 9 degrees), so the fold stops short of flat.
  const pocket = usePlay<HTMLSpanElement>(opening, (el) => [
    play(el, CUES.pocket, (t) => ({ transform: `translateZ(12px) rotateX(${(-170 * span(t, CUES.pocket, easePage)).toFixed(2)}deg)` })),
  ]);
  const pocketShade = usePlay<HTMLSpanElement>(opening, (el) => [
    play(el, CUES.pocket, (t) => ({ opacity: Math.sin(Math.PI * span(t, CUES.pocket, easePage)) * 0.35 })),
  ]);
  const castLeft = usePlay<HTMLSpanElement>(opening, (el) => [play(el, CUES.gateLeft, (t) => castFade(t, CUES.gateLeft))]);
  const castRight = usePlay<HTMLSpanElement>(opening, (el) => [play(el, CUES.gateRight, (t) => castFade(t, CUES.gateRight))]);
  const camera = usePlay<HTMLDivElement>(opening, (el) => [
    play(el, [CUES.approach[0], DURATION], (t) => ({
      transform: `translateY(${-7 * span(t, CUES.approach)}%) scale(${1 + 0.1 * span(t, CUES.approach) + 2.1 * span(t, CUES.dive, (x) => x ** 3)})`,
    })),
  ]);
  const lastPage = usePlay<HTMLSpanElement>(opening, (el) => [play(el, CUES.wash, (t) => ({ opacity: 1 - span(t, CUES.wash) }))]);
  const wash = usePlay<HTMLSpanElement>(opening, (el) => [play(el, CUES.wash, (t) => ({ opacity: span(t, CUES.wash) }))]);
  // The turning sheets push the air outwards.
  const air = usePlay<HTMLSpanElement>(opening, (el) => [
    play(el, CUES.approach, (t) => ({ transform: `scale(${1 + 0.35 * span(t, CUES.approach, easeOut)})` })),
  ]);

  const bending = ready || opening;
  const [first, second] = names;

  return (
    <AnimatePresence>
      {!done && (
        <m.div
          className={styles.overlay}
          data-opening={opening || undefined}
          role="dialog"
          aria-modal="true"
          aria-labelledby="envelope-guest"
          onPointerMove={lean}
          onPointerLeave={settle}
          exit={{ opacity: 0, transition: { duration: 0.7, ease: [0.65, 0, 0.35, 1] } }}
        >
          <Table />

          {/* CSS (not JS) entrance: the guest's name is the LCP element, so it
              must paint from the server HTML before hydration. */}
          <div ref={greeting} className={styles.greeting}>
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
          </div>

          <div className={styles.scene}>
            {/* Everything in here is drawing; the button over it is the control. */}
            <div ref={camera} aria-hidden="true" className={styles.camera}>
              <m.div className={styles.envelope} style={{ rotateX: leanX, rotateY: leanY }}>
                <span className={styles.ground} />
                <span className={styles.back} />

                {/* The booklet, last page first. */}
                <span className={styles.booklet}>
                  {/* The invitation itself: a lace-edged card with roses and pearls in two corners. */}
                  <span className={`${styles.page} ${styles.lastPage}`}>
                    <span className={styles.letterLace} />
                    <span className={styles.letterGilt} />
                    <span className={styles.letterRoses} />
                    <span className={styles.letterRoses} data-corner="foot" />
                    <span ref={lastPage} className={styles.lastPageCopy}>
                      <span className={styles.pageLead}>You are invited to celebrate</span>
                      <span className={styles.pageNames}>
                        {first} <span className={styles.amp}>&amp;</span> {second}
                      </span>
                      <span className={styles.pageDivider} />
                      <span className={styles.pageDate}>{formatLongDate(weddingDate)}</span>
                    </span>
                  </span>
                  <Sheet
                    cue={CUES.leafTwo}
                    playing={opening}
                    depth={[2, 2]}
                    hinge="left"
                    rest={168}
                    bending={bending}
                    front={<span className={`${styles.page} ${styles.vellum}`} />}
                    back={<span className={`${styles.page} ${styles.vellum}`} />}
                  />
                  <Sheet
                    cue={CUES.leafOne}
                    playing={opening}
                    depth={[3, 3]}
                    hinge="left"
                    rest={172}
                    bending={bending}
                    front={<span className={`${styles.page} ${styles.patterned}`} />}
                    back={<span className={`${styles.page} ${styles.plain}`} />}
                  />
                  <Sheet
                    cue={CUES.cover}
                    playing={opening}
                    depth={[4, 4]}
                    hinge="left"
                    rest={176}
                    stiffness={0.45}
                    bending={bending}
                    front={
                      <span className={`${styles.page} ${styles.coverFront}`}>
                        <span className={styles.coverRule} />
                        <span className={styles.coverMonogram}>{monogram}</span>
                      </span>
                    }
                    back={<span className={`${styles.page} ${styles.patterned}`} />}
                  />
                </span>

                {/* The lace gates, each with the shadow it throws while shut. */}
                <span ref={castLeft} className={styles.laceCast} />
                <span ref={castRight} className={styles.laceCast} data-side="right" />
                <Sheet
                  cue={CUES.gateLeft}
                  playing={opening}
                  // Over the booklet while shut; under its turned leaves once it lies open.
                  depth={[8, -4]}
                  hinge="left"
                  rest={178}
                  bending={bending}
                  className={styles.gate}
                  front={<span className={styles.lace} />}
                />
                <Sheet
                  cue={CUES.gateRight}
                  playing={opening}
                  depth={[8.5, -3.5]}
                  hinge="right"
                  rest={178}
                  bending={bending}
                  className={styles.gate}
                  front={<span className={styles.lace} data-side="right" />}
                />

                {/* The pocket that holds the gates down, and the seal on its point. */}
                <span ref={pocket} className={styles.pocket}>
                  <span className={styles.pocketHint}>
                    <Pocket />
                    <span ref={pocketShade} className={styles.pocketShade} />
                    <span ref={seal} className={styles.sealSlot}>
                      <span className={styles.sealShadow} />
                      <span className={styles.seal}>
                        <span className={styles.sealWax} />
                        <span className={styles.sealSheen} />
                        <span className={styles.sealLetter}>{monogram}</span>
                      </span>
                    </span>
                  </span>
                </span>
              </m.div>
            </div>

            <button type="button" onClick={open} disabled={opening} className={styles.trigger}>
              <span className="sr-only">Open your invitation</span>
            </button>
          </div>

          <div className={styles.foot}>
            {opening ? (
              <button type="button" onClick={finish} className={styles.skip}>
                Skip
              </button>
            ) : (
              <p
                aria-hidden="true"
                className={`${styles.hint} animate-in fade-in-0 duration-1000 delay-1000 fill-mode-both motion-reduce:animate-none`}
              >
                Tap the seal to open
              </p>
            )}
          </div>

          <span ref={air} aria-hidden="true" className={styles.air}>
            <Air />
          </span>
          <span ref={wash} aria-hidden="true" className={styles.wash} />
        </m.div>
      )}
    </AnimatePresence>
  );
}

/** The shadow a gate throws goes as soon as the gate lifts. */
const castFade = (t: number, cue: readonly [number, number]) => ({ opacity: 1 - Math.min(span(t, cue, easePage) * 3, 1) });

const POCKET = 'M0 392V366Q0 352 12 343L462 14Q500 -12 538 14L988 343Q1000 352 1000 366V392Q1000 400 990 400H10Q0 400 0 392Z';

/** The pocket: up both diagonals to a soft point under the seal. Paper outside; inside, a liner with gold garlands (florals-liner.svg). */
function Pocket() {
  const id = useId();
  return (
    <>
      <svg viewBox="0 0 1000 400" preserveAspectRatio="none" className={styles.pocketFront}>
        <defs>
          <linearGradient id={`${id}-paper`} x1="0.35" y1="0" x2="0.5" y2="1">
            <stop offset="0" className={styles.paperHi} />
            <stop offset="0.55" className={styles.paper} />
            <stop offset="1" className={styles.paperLo} />
          </linearGradient>
        </defs>
        <path d={POCKET} fill={`url(#${id}-paper)`} />
        <path d="M12 343L462 14Q500 -12 538 14L988 343" className={styles.paperEdge} />
      </svg>
      <svg viewBox="0 0 1000 400" preserveAspectRatio="none" className={styles.pocketBack}>
        <defs>
          {/* Light pooling at the open mouth, shade toward the point. */}
          <linearGradient id={`${id}-sheen`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" className={styles.linerSheenHi} />
            <stop offset="1" className={styles.linerSheenLo} />
          </linearGradient>
        </defs>
        <path d={POCKET} className={styles.linerBase} />
        <path d={POCKET} fill={`url(#${id}-sheen)`} />
      </svg>
      <span className={styles.pocketArt} />
    </>
  );
}
