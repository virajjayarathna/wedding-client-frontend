'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { m, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { SectionHeading } from '@/components/layout/section-heading';
import { LeafView } from './leaf';
import { buildLeaves, FaceContent, isBoard, type BookCopy, type Face } from './pages';
import { usePageTurn } from './use-page-turn';
import styles from './book.module.css';

/**
 * The photo album.
 *
 * A cloth-bound album with the couple's photograph set into an arched window
 * on the cover. The cover swings open on its spine; after that every page is
 * paper, and turns by its corner: pull it across with a finger, or tap a side,
 * use the arrow keys or the buttons underneath (see use-page-turn.ts).
 *
 * From 768px the album lies open as a two-page spread; on a phone it shows
 * one page at the full width of the column and a turned page leaves to the
 * left. The album settles into place each time it scrolls into view.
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

/**
 * Whether the album is on screen, for its entrance. Null until the browser
 * has looked, so the server's HTML never hides it. It comes in once a fair
 * part of it shows and resets only when it has gone completely.
 */
function useOnScreen(ref: React.RefObject<HTMLElement | null>): boolean | null {
  const [onScreen, setOnScreen] = useState<boolean | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry.isIntersecting) setOnScreen(false);
        else if (entry.intersectionRatio >= 0.15) setOnScreen(true);
      },
      { threshold: [0, 0.15] },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return onScreen;
}

/** The edges of the pages: one line per quarter of the book lying on that side. */
const EDGE_LINES = [1, 2, 3, 4];

interface BookProps {
  images: string[];
  copy: BookCopy;
}

const counted = (face: Face) => !isBoard(face) && face.kind !== 'blank' && face.kind !== 'flyleaf';

export default function Book({ images, copy }: BookProps) {
  const reduced = useReducedMotion() ?? false;
  const spread = useSpreadLayout();

  const leaves = useMemo(() => buildLeaves(images, spread), [images, spread]);
  const max = leaves.length;
  const rigid = useMemo(() => leaves.map((leaf) => isBoard(leaf.front) || isBoard(leaf.back)), [leaves]);
  const { turned, leaves: motions, goTo, next, prev, holdBy, draggedRef, handlers } = usePageTurn({ rigid, spread, reduced });

  // Photographs load two leaves ahead, and stay: a page on its way back, or
  // riffling past, must not lose its picture.
  const [reach, setReach] = useState(2);
  if (turned + 2 > reach) setReach(turned + 2);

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

  const sceneRef = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(sceneRef);

  // The fold is worked out in pixels, so the page has to be measured.
  const pageRef = useRef<HTMLDivElement>(null);
  const width = useMotionValue(0);
  const height = useMotionValue(0);
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const observer = new ResizeObserver(() => {
      width.set(page.offsetWidth);
      height.set(page.offsetHeight);
    });
    observer.observe(page);
    return () => observer.disconnect();
  }, [width, height]);

  // A closed spread album is one board wide: it sits with that board centred,
  // and moves over exactly as fast as the cover opens.
  const opened = motions[0].progress;
  const finished = motions[max - 1].progress;
  const x = useTransform(() => (spread ? `${-25 * (1 - opened.get()) + 25 * finished.get()}%` : '0%'));
  // The shadow on the table is as wide as the boards lying over it.
  const leftShadow = useTransform(() => `scaleX(${Math.max(0, -Math.cos(Math.PI * opened.get()))})`);
  const rightShadow = useTransform(() => `scaleX(${Math.max(0, Math.cos(Math.PI * finished.get()))})`);

  // Page edges lie on the boards, so only where a board lies flat.
  const leftFlat = useTransform(() => (opened.get() > 0.99 ? 'visible' : 'hidden'));
  const rightFlat = useTransform(() => (finished.get() < 0.01 || !spread ? 'visible' : 'hidden'));

  const closedFront = turned === 0;
  const closedBack = turned === max;
  // Edge lines stand for the paper lying *under* the top page on each side,
  // as a share of all the paper (covers left out). Leaves 1..papers are paper:
  // on the right, leaf `turned` is on top and the rest lie under it; on the
  // left, leaf `turned - 1` is on top of `turned - 2` others. Under the last
  // page there is only the board: no edges there, or a white sheet would show
  // through while that page turns.
  const papers = rigid.filter((r) => !r).length;
  const share = (sheets: number) => Math.min(Math.max(sheets, 0), papers) / Math.max(papers, 1);
  const underRight = share(papers - turned);
  const underLeft = share(turned - 2);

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
        <div className={styles.entrance} data-away={onScreen === false || undefined}>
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
              const forward = (e.clientX - rect.left) / rect.width >= (spread ? 0.5 : 0.3);
              // The page turns by the corner nearest the tap.
              holdBy(forward ? turned : turned - 1, e.clientY - rect.top < rect.height / 2);
              if (forward) next();
              else prev();
            }}
            {...handlers}
          >
            <m.div className={styles.book} style={{ x }}>
              <div ref={pageRef} className={`${styles.page} ${styles.measure}`} />
              {spread ? (
                <>
                  <m.span className={`${styles.ground} ${styles.groundLeft}`} style={{ transform: leftShadow }} />
                  <m.span className={`${styles.ground} ${styles.groundRight}`} style={{ transform: rightShadow }} />
                </>
              ) : (
                <div className={`${styles.face} ${styles.base}`} data-side="front">
                  <FaceContent face={{ kind: 'backcover' }} copy={copy} near={false} />
                </div>
              )}

              <m.div className={styles.block} style={{ visibility: rightFlat }}>
                {EDGE_LINES.map((line) => (
                  <span
                    key={line}
                    className={`${styles.edges} ${styles.edgesRight}`}
                    style={{ '--line': line } as React.CSSProperties}
                    data-shown={line <= Math.ceil(underRight * EDGE_LINES.length) || undefined}
                  />
                ))}
              </m.div>
              {spread && (
                <m.div className={styles.block} style={{ visibility: leftFlat }}>
                  {EDGE_LINES.map((line) => (
                    <span
                      key={line}
                      className={`${styles.edges} ${styles.edgesLeft}`}
                      style={{ '--line': line } as React.CSSProperties}
                      data-shown={line <= Math.ceil(underLeft * EDGE_LINES.length) || undefined}
                    />
                  ))}
                </m.div>
              )}

              {leaves.map((leaf, i) => (
                <LeafView
                  key={`${spread ? 's' : 'p'}-${i}`}
                  leaf={leaf}
                  index={i}
                  count={max}
                  motion={motions[i]}
                  width={width}
                  height={height}
                  near={i <= reach}
                  folio={folios[i]}
                  copy={copy}
                  spread={spread}
                />
              ))}
            </m.div>
          </div>
        </div>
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
