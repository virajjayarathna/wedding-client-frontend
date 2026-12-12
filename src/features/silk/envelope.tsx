'use client';

import { m, type MotionStyle } from 'framer-motion';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Monogram, shortDotDate } from './ornaments';
import styles from './silk.module.css';

/**
 * The sage envelope, built from five paper pieces so the flap can swing open
 * in 3D: the back, whatever is tucked inside (`children`), the two side flaps
 * and the bottom flap as the pocket, and the top flap with an outer and an
 * inner face. Sized by its width (a container), so text on it scales with it.
 * `open` lays the flap back behind the cards; the welcome animates it there.
 */
export function Envelope({
  open = false,
  className,
  children,
  overlay,
}: {
  open?: boolean;
  className?: string;
  /** The cards inside, between the back and the pocket. */
  children?: ReactNode;
  /** On top of everything: the guest's name, the seal. */
  overlay?: ReactNode;
}) {
  return (
    <div className={cn(styles.envelope, className)} data-open={open}>
      <span aria-hidden="true" className={styles.envBack} />
      <div className={styles.envInside}>{children}</div>
      <span aria-hidden="true" className={cn(styles.envPiece, styles.envLeft)} />
      <span aria-hidden="true" className={cn(styles.envPiece, styles.envRight)} />
      <span aria-hidden="true" className={cn(styles.envPiece, styles.envBottom)} />
      <span aria-hidden="true" className={styles.envFlap}>
        <span className={styles.envFlapOuter} />
        <span className={styles.envFlapInner} />
      </span>
      {overlay}
    </div>
  );
}

/** The two arched cards the design tucks in the envelope: the date, and the monogram. */
export function ArchCards({
  names,
  weddingDate,
  paperStyle,
  sageStyle,
}: {
  names: [string, string];
  weddingDate: string;
  /** Scroll-linked motion for each card (the hero lifts them as it scrolls). */
  paperStyle?: MotionStyle;
  sageStyle?: MotionStyle;
}) {
  return (
    <>
      <m.span aria-hidden="true" className={cn(styles.archCard, styles.archPaper)} style={paperStyle}>
        <span className={styles.archDate}>{shortDotDate(weddingDate)}</span>
      </m.span>
      <m.span aria-hidden="true" className={cn(styles.archCard, styles.archSage)} style={sageStyle}>
        <Monogram names={names} className={styles.archMonogram} />
      </m.span>
    </>
  );
}
