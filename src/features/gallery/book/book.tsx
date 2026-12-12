'use client';

import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import {
  animate,
  m,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { SectionHeading } from '@/components/layout/section-heading';
import { buildLeaves, FaceContent, isBoard, type BookCopy, type Face, type Leaf } from './pages';
import { useSpreadNav } from './use-spread-nav';
import styles from './book.module.css';

/**
 * The photo album.
 *
 * A cloth-bound album with the couple's photograph set into an arched window
 * on the cover. Tap the cover and it swings open on its spine; every page
 * after that is a real leaf that turns over in 3D — tap a side, swipe, use
 * the arrow keys or the buttons underneath.
 *
 * From 768px the album lies open as a two-page spread; on a phone it shows
 * one page at the full width of the column and a turned page swings away to
 * the left. As it scrolls into view the album tilts up off the table.
 */

const SPREAD_QUERY = '(min-width: 768px)';

function subscribe(onChange: () => void) {
  const query = window.matchMedia(SPREAD_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** Server and first client render agree on the phone layout; then it follows the screen. */
function useSpreadLayout(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(SPREAD_QUERY).matches,
    () => false,
  );
}

interface BookProps {
  images: string[];
  copy: BookCopy;
}

const counted = (face: Face) => !isBoard(face) && face.kind !== 'blank';

export default function Book({ images, copy }: BookProps) {
  const reduced = useReducedMotion() ?? false;
  const spread = useSpreadLayout();

  const leaves = useMemo(() => buildLeaves(images, spread), [images, spread]);
  const max = leaves.length;
  const { turned, goTo, next, prev, draggedRef, handlers } = useSpreadNav(max);

  // Page numbers, in reading order, for every face that is a page of paper.
  const folios = useMemo(() => {
    let n = 0;
    return leaves.map((leaf) => ({
      front: counted(leaf.front) ? ++n : undefined,
      back: spread && counted(leaf.back) ? ++n : undefined,
    }));
  }, [leaves, spread]);
  const pageCount = folios.reduce((sum, f) => sum + (f.front ? 1 : 0) + (f.back ? 1 : 0), 0);

  // Which `turned` value shows each photograph, for the screen-reader jump list.
  const photoToTurn = useMemo(() => {
    const map: number[] = [];
    leaves.forEach((leaf, i) => {
      if (leaf.front.kind === 'plate') map[leaf.front.index] = i;
      if (spread && leaf.back.kind === 'plate') map[leaf.back.index] = i + 1;
    });
    return map;
  }, [leaves, spread]);

  // Tilt up off the table as it scrolls in.
  const sceneRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: sceneRef, offset: ['start end', 'center center'] });
  const tilt = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [28, 0]);
  const rise = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [80, 0]);
  const grow = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [0.86, 1]);
  const fade = useTransform(scrollYProgress, [0, 0.5], reduced ? [1, 1] : [0, 1]);

  const closedFront = turned === 0;
  const closedBack = turned === max;
  // A closed spread album is one board wide: slide it so the board is centred.
  const shift = !spread ? '0%' : closedFront ? '-25%' : closedBack ? '25%' : '0%';

  const status = closedFront
    ? 'Tap the cover to open'
    : closedBack
      ? 'The end'
      : spread
        ? pageLabel(folios[turned - 1]?.back, folios[turned]?.front, pageCount)
        : pageLabel(folios[turned]?.front, undefined, pageCount);

  return (
    <div className={styles.wrap}>
      <SectionHeading title="Our album" description="A few of our favourite moments, bound for you." className={styles.heading} />

      <div ref={sceneRef} className={styles.scene}>
        <m.div className={styles.tilt} style={{ rotateX: tilt, y: rise, scale: grow, opacity: fade }}>
          <div
            className={styles.stage}
            data-layout={spread ? 'spread' : 'single'}
            tabIndex={0}
            role="group"
            aria-roledescription="photo album"
            aria-label="Photo album. Use the left and right arrow keys to turn the pages."
            onClick={(e) => {
              if (draggedRef.current) return;
              if (closedFront) return next();
              if (closedBack) return prev();
              const rect = e.currentTarget.getBoundingClientRect();
              const x = (e.clientX - rect.left) / rect.width;
              if (x >= (spread ? 0.5 : 0.3)) next();
              else prev();
            }}
            {...handlers}
          >
            <m.div
              className={styles.book}
              initial={false}
              animate={{ x: shift }}
              transition={{ duration: reduced ? 0 : 0.9, ease: [0.65, 0, 0.35, 1] }}
            >
              {/* Boards and the edge of the page block, under the leaves. */}
              {spread ? (
                <>
                  {!closedFront && <span className={`${styles.board} ${styles.boardLeft}`} />}
                  {!closedBack && <span className={`${styles.board} ${styles.boardRight}`} />}
                  {!closedFront && !closedBack && (
                    <>
                      <span className={`${styles.block} ${styles.blockLeft}`} />
                      <span className={`${styles.block} ${styles.blockRight}`} />
                    </>
                  )}
                </>
              ) : (
                <>
                  <div className={`${styles.face} ${styles.base}`} data-side="front">
                    <FaceContent face={{ kind: 'backcover' }} copy={copy} near={false} />
                  </div>
                  {!closedBack && <span className={`${styles.block} ${styles.blockRight}`} />}
                </>
              )}

              {leaves.map((leaf, i) => (
                <LeafView
                  key={`${spread ? 's' : 'p'}-${i}`}
                  leaf={leaf}
                  index={i}
                  count={max}
                  flipped={i < turned}
                  near={Math.abs(i - turned) <= 2}
                  folio={folios[i]}
                  copy={copy}
                  reduced={reduced}
                  spread={spread}
                />
              ))}
            </m.div>
          </div>
        </m.div>
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.navButton} onClick={prev} disabled={closedFront} aria-label="Previous page">
          <ChevronLeft aria-hidden="true" />
        </button>
        <div className={styles.status}>
          <p aria-live="polite">{status}</p>
          <span className={styles.progress} aria-hidden="true">
            <span className={styles.progressFill} style={{ transform: `scaleX(${max ? turned / max : 0})` }} />
          </span>
        </div>
        {closedBack ? (
          <button type="button" className={styles.navButton} onClick={() => goTo(0)} aria-label="Back to the cover">
            <RotateCcw aria-hidden="true" />
          </button>
        ) : (
          <button type="button" className={styles.navButton} onClick={next} aria-label="Next page">
            <ChevronRight aria-hidden="true" />
          </button>
        )}
      </div>

      <ul className="sr-only">
        {images.map((src, i) => (
          <li key={src}>
            <button type="button" onClick={() => goTo(photoToTurn[i] ?? 0)}>
              Photograph {i + 1}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function pageLabel(a: number | undefined, b: number | undefined, total: number): string {
  if (a && b) return `Pages ${a}–${b} of ${total}`;
  const one = a ?? b;
  return one ? `Page ${one} of ${total}` : '';
}

interface LeafViewProps {
  leaf: Leaf;
  index: number;
  count: number;
  flipped: boolean;
  near: boolean;
  folio: { front?: number; back?: number };
  copy: BookCopy;
  reduced: boolean;
  spread: boolean;
}

/**
 * One sheet, hinged on the spine. Its rotation is a motion value so the
 * stacking order and the light across the page follow the turn frame by
 * frame: a leaf in mid-air is above everything, a leaf at rest goes to the
 * top of whichever pile it landed on.
 */
function LeafView({ leaf, index, count, flipped, near, folio, copy, reduced, spread }: LeafViewProps) {
  const rotate = useMotionValue(flipped ? -180 : 0);

  useEffect(() => {
    const target = flipped ? -180 : 0;
    if (rotate.get() === target) return;
    if (reduced) {
      rotate.set(target);
      return;
    }
    const controls = animate(rotate, target, {
      duration: index === 0 ? 1.1 : 0.9,
      ease: [0.45, 0.05, 0.2, 1],
    });
    return () => controls.stop();
  }, [flipped, reduced, rotate, index]);

  const zIndex = useTransform(rotate, (r) => (r > -0.5 ? count - index + 2 : r < -179.5 ? index + 2 : count + 10 + index));
  // Light falls off the page as it lifts towards the reader, and back on as it lands.
  const frontShade = useTransform(rotate, [0, -90], [0, 0.32]);
  const backShade = useTransform(rotate, [-90, -180], [0.32, 0]);
  // A turning page lifts a little at its middle.
  const lift = useTransform(rotate, [0, -90, -180], [0, -14, 0]);

  return (
    <m.div className={styles.leaf} style={{ rotateY: rotate, zIndex, z: lift }}>
      <div className={`${styles.face} ${isBoard(leaf.front) ? styles.faceBoard : ''}`} data-side="front">
        <FaceContent face={leaf.front} copy={copy} folio={folio.front} near={near} />
        <m.span className={styles.shade} style={{ opacity: frontShade }} />
      </div>
      <div className={`${styles.face} ${styles.faceBack} ${isBoard(leaf.back) ? styles.faceBoard : ''}`} data-side="back">
        {spread ? <FaceContent face={leaf.back} copy={copy} folio={folio.back} near={near} /> : <div className={styles.paper} />}
        <m.span className={styles.shade} style={{ opacity: backShade }} />
      </div>
    </m.div>
  );
}
