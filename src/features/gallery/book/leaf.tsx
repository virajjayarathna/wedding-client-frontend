'use client';

import { m, useTransform, type MotionValue } from 'framer-motion';
import { FaceContent, isBoard, type BookCopy, type Leaf } from './pages';
import { foldPage, toClipPath } from './fold';
import type { LeafMotion } from './use-page-turn';
import styles from './book.module.css';

/**
 * One sheet of the album, drawn from how far it has turned.
 *
 * Paper folds: the front is cut back along the crease and the flap lies over
 * it showing the other side, lit as if it were rolling (see fold.ts). Boards
 * don't fold: a cover swings on the spine in 3D.
 */

interface LeafProps {
  leaf: Leaf;
  index: number;
  count: number;
  motion: LeafMotion;
  /** The measured page, in px. */
  width: MotionValue<number>;
  height: MotionValue<number>;
  /** Load photographs. False for pages far from the open spread. */
  near: boolean;
  folio: { front?: number; back?: number };
  copy: BookCopy;
  spread: boolean;
}

export function LeafView(props: LeafProps) {
  return isBoard(props.leaf.front) || isBoard(props.leaf.back) ? <BoardLeaf {...props} /> : <PaperLeaf {...props} />;
}

/** On a phone there is no left-hand page: a turned leaf leaves the screen. */
const fadeOut = (p: number, from: number, to: number) => Math.min(Math.max((to - p) / (to - from), 0), 1);

function PaperLeaf({ leaf, index, count, motion, width, height, near, folio, copy, spread }: LeafProps) {
  const { progress, lift, top } = motion;
  const fold = useTransform(() =>
    foldPage({
      width: width.get(),
      height: height.get(),
      progress: progress.get(),
      lift: lift.get(),
      top: top.get(),
    }),
  );

  const frontShown = useTransform(() => (progress.get() >= 0.999 ? 'hidden' : 'visible'));
  const frontClip = useTransform(() => {
    const f = fold.get();
    return f ? toClipPath(f.front) : 'none';
  });
  const flapShown = useTransform(() => (fold.get() || (spread && progress.get() >= 0.999) ? 'visible' : 'hidden'));
  const flapClip = useTransform(() => {
    const f = fold.get();
    return f ? toClipPath(f.flap) : 'none';
  });
  const flapTransform = useTransform(() => fold.get()?.flapMatrix ?? 'none');
  const flapOpacity = useTransform(() => (spread ? 1 : fadeOut(progress.get(), 0.78, 0.96)));

  const flapStrip = useTransform(() => fold.get()?.flapStrip ?? 'none');
  const frontStrip = useTransform(() => fold.get()?.frontStrip ?? 'none');
  const castStrip = useTransform(() => fold.get()?.castStrip ?? 'none');
  // The light goes back to nothing as the page comes to lie flat.
  const light = useTransform(() => (fold.get() ? Math.min(1, Math.sin(Math.PI * progress.get()) * 2.2) : 0));
  const edgeTransform = useTransform(() => `scaleY(${fold.get()?.edge ?? 0})`);
  const edgeOrigin = useTransform(() => (top.get() ? '100% 0%' : '100% 100%'));

  return (
    <>
      <m.div className={styles.page} style={{ zIndex: 2 + count - index, visibility: frontShown }}>
        <m.span className={`${styles.strip} ${styles.stripCast}`} style={{ transform: castStrip, opacity: light }} />
        <m.div className={styles.sheet} data-side="front" style={{ clipPath: frontClip }}>
          <FaceContent face={leaf.front} copy={copy} folio={folio.front} near={near} />
          <m.span className={`${styles.strip} ${styles.stripFront}`} style={{ transform: frontStrip, opacity: light }} />
        </m.div>
      </m.div>

      <m.div
        className={styles.flap}
        style={{ zIndex: 3 + count + index, visibility: flapShown, transform: flapTransform, opacity: flapOpacity }}
      >
        <m.span className={styles.edgeShadow} style={{ transform: edgeTransform, transformOrigin: edgeOrigin, opacity: light }} />
        <m.div className={styles.sheet} data-side="back" style={{ clipPath: flapClip }}>
          <FaceContent face={leaf.back} copy={copy} folio={folio.back} near={near} />
          <m.span className={`${styles.strip} ${styles.stripFlap}`} style={{ transform: flapStrip, opacity: light }} />
        </m.div>
      </m.div>
    </>
  );
}

function BoardLeaf({ leaf, index, count, motion, near, folio, copy, spread }: LeafProps) {
  const { progress } = motion;
  const rotateY = useTransform(progress, (p) => -180 * p);
  // The front cover is on top of every page while closed and under them all
  // once open; the back cover the other way round.
  const zIndex = useTransform(progress, (p) => ((index === 0) === p < 0.5 ? 4 + count * 2 : 0));
  const frontShade = useTransform(progress, [0, 0.5], [0, 0.35]);
  const backShade = useTransform(progress, [0.5, 1], [0.4, 0]);
  const backOpacity = useTransform(progress, (p) => (spread ? 1 : fadeOut(p, 0.55, 0.85)));
  const shown = useTransform(progress, (p) => (!spread && p > 0.85 ? 'hidden' : 'visible'));
  const frontIsBoard = isBoard(leaf.front);

  return (
    <m.div className={styles.leaf} style={{ rotateY, zIndex, visibility: shown }}>
      {/* The inside of the back cover: its last page is pasted onto the board. */}
      {!frontIsBoard && <div className={`${styles.face} ${styles.faceBoard} ${styles.cloth}`} data-side="front" />}
      <div className={`${styles.face} ${frontIsBoard ? styles.faceBoard : styles.faceOver}`} data-side="front">
        <FaceContent face={leaf.front} copy={copy} folio={folio.front} near={near} />
        <m.span className={styles.shade} style={{ opacity: frontShade }} />
      </div>
      <m.div className={`${styles.face} ${styles.faceBack} ${styles.faceBoard}`} data-side="back" style={{ opacity: backOpacity }}>
        <FaceContent face={leaf.back} copy={copy} folio={folio.back} near={near} />
        <m.span className={styles.shade} style={{ opacity: backShade }} />
      </m.div>
    </m.div>
  );
}
