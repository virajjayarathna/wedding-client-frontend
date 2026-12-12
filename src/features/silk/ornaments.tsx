'use client';

import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { WEDDING_TIME_ZONE } from '@/lib/format';
import { cn } from '@/lib/utils';
import styles from './silk.module.css';

/**
 * Marks a block as seen the first time it scrolls into view, so its CSS
 * choreography (`[data-seen='true'] …` in the module) can play. Nothing is
 * hidden in the server HTML: only blocks that start below the fold, after
 * hydration and with motion on, are set to `false` first. The attribute goes
 * straight to the DOM, so there is nothing to mismatch on hydration.
 */
export function useSeen<T extends HTMLElement>(margin = '0px 0px -12% 0px') {
  const ref = useRef<T>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const element = ref.current;
    if (!element || reduced) return;
    if (element.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    element.dataset.seen = 'false';
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        element.dataset.seen = 'true';
        observer.disconnect();
      },
      { rootMargin: margin },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      delete element.dataset.seen;
    };
  }, [reduced, margin]);
  return ref;
}

type InViewTag = 'div' | 'li' | 'ol' | 'ul' | 'header' | 'article' | 'figure' | 'p' | 'a';

/** A block that plays its entrance once, when it scrolls in (see `useSeen`). */
export function InView({
  as = 'div',
  className,
  style,
  children,
  id,
}: {
  as?: InViewTag;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  id?: string;
}) {
  const ref = useSeen<HTMLElement>();
  const Tag = as;
  return (
    <Tag ref={ref as never} id={id} className={className} style={style}>
      {children}
    </Tag>
  );
}

/**
 * The design's title: a tracked eyebrow, then "THE" in spaced capitals and
 * the last word in gold script ("THE Details", "OUR Story"). The capitals
 * open their tracking and the script wipes in, left to right.
 */
export function SectionTitle({ id, eyebrow, lead, script }: { id: string; eyebrow: string; lead: string; script: string }) {
  const ref = useSeen<HTMLElement>();
  return (
    <header ref={ref} className={styles.title}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2 id={id} className={styles.titleText}>
        <span className={styles.titleLead}>{lead}</span> <span className={styles.titleScript}>{script}</span>
      </h2>
    </header>
  );
}

/** Thin rule — pearl — thin rule. */
export function Rule({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn(styles.rule, className)}>
      <span />
      <i />
      <span />
    </span>
  );
}

/** A round outlined icon holder; its ring draws itself when the card arrives. */
export function Medallion({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span aria-hidden="true" className={cn(styles.medallion, className)}>
      <svg viewBox="0 0 60 60" className={styles.medallionRing} focusable="false">
        <circle cx="30" cy="30" r="28.5" pathLength="1" />
      </svg>
      {children}
    </span>
  );
}

/** "N & K" in script with a gold ampersand. */
export function Monogram({ names, className }: { names: [string, string]; className?: string }) {
  const [first, second] = initials(names);
  return (
    <span className={cn(styles.monogram, className)}>
      {first}
      <span className={styles.monogramAmp}>&amp;</span>
      {second}
    </span>
  );
}

/** First letters of each name, safe with non-Latin names. */
export function initials([first, second]: [string, string]): [string, string] {
  const letter = (name: string) => Array.from(name.trim())[0]?.toUpperCase() ?? '';
  return [letter(first), letter(second)];
}

function dateParts(iso: string, options: Intl.DateTimeFormatOptions) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: WEDDING_TIME_ZONE, ...options }).formatToParts(date);
  return (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
}

/** "27 . 12 . 26", as the design prints it on the cards. */
export function shortDotDate(iso: string): string {
  const get = dateParts(iso, { day: '2-digit', month: '2-digit', year: '2-digit' });
  return get ? `${get('day')} . ${get('month')} . ${get('year')}` : '';
}

/** "September 1, 2026". */
export function monthDayYear(iso: string): string {
  const get = dateParts(iso, { day: 'numeric', month: 'long', year: 'numeric' });
  return get ? `${get('month')} ${get('day')}, ${get('year')}` : '';
}

/**
 * A gold wax seal pressed with a sprig. Drawn once, with an id prefix so two
 * seals on a page don't share gradients.
 */
export function WaxSeal({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}-wax`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" className={styles.waxLight} />
          <stop offset="0.5" className={styles.waxMid} />
          <stop offset="1" className={styles.waxDeep} />
        </radialGradient>
        <radialGradient id={`${id}-well`} cx="0.62" cy="0.7" r="0.75">
          <stop offset="0" className={styles.waxLight} />
          <stop offset="0.6" className={styles.waxMid} />
          <stop offset="1" className={styles.waxDeep} />
        </radialGradient>
      </defs>
      <path
        d="M50 3 C 60 2, 66 7, 74 9 C 84 12, 90 19, 94 28 C 98 37, 96 45, 97 53 C 98 63, 93 71, 88 79 C 82 88, 73 93, 63 96 C 54 99, 45 97, 37 96 C 27 94, 18 89, 12 81 C 6 73, 3 64, 3 54 C 3 44, 4 35, 9 27 C 14 18, 22 10, 31 6 C 37 3, 43 3, 50 3 Z"
        fill={`url(#${id}-wax)`}
      />
      <circle cx="50" cy="50" r="33" fill={`url(#${id}-well)`} />
      <circle cx="50" cy="50" r="33" fill="none" className={styles.waxEdge} strokeWidth="1.6" />
      <g className={styles.waxSprig} fill="none" strokeWidth="1.6" strokeLinecap="round">
        <path d="M50 76 C 49 62, 50 46, 52 27" />
        <path d="M50.4 66 C 44 63, 40 58, 39 52 C 45 53, 49 58, 50.4 66 Z" />
        <path d="M50.6 62 C 57 60, 61 55, 62 49 C 56 50, 52 55, 50.6 62 Z" />
        <path d="M50.8 52 C 45 49, 42 44, 42 38 C 47 40, 50 45, 50.8 52 Z" />
        <path d="M51.2 47 C 57 45, 60 40, 60 34 C 55 36, 52 41, 51.2 47 Z" />
        <path d="M51.8 37 C 48 34, 46 30, 47 26 C 50 28, 52 32, 51.8 37 Z" />
      </g>
    </svg>
  );
}

/** A sprig of baby's breath: thin stems ending in tiny pale blooms. */
export function Gypsophila({ className }: { className?: string }) {
  const blooms: Array<[number, number, number]> = [
    [70, 14, 3.2], [78, 20, 2.6], [64, 22, 2.8], [86, 30, 3], [74, 32, 2.4], [92, 18, 2.2], [58, 34, 2.6], [82, 42, 2.8],
    [66, 44, 2.2], [96, 38, 2.4], [52, 48, 2.6], [88, 54, 2.2], [76, 52, 2.6], [100, 26, 2], [60, 12, 2.2], [46, 40, 2],
    [70, 62, 2.2], [94, 64, 2], [84, 10, 2.4], [56, 58, 2],
  ];
  return (
    <svg viewBox="0 0 110 130" className={className} aria-hidden="true" focusable="false">
      <g className={styles.gypStems} fill="none" strokeWidth="0.9" strokeLinecap="round">
        <path d="M14 128 C 30 100, 48 76, 70 14" />
        <path d="M34 92 C 50 74, 70 58, 86 30" />
        <path d="M44 80 C 56 66, 64 50, 58 34" />
        <path d="M52 70 C 66 62, 80 56, 96 38" />
        <path d="M48 76 C 60 72, 72 70, 88 54" />
        <path d="M60 46 C 66 36, 76 30, 92 18" />
        <path d="M40 86 C 46 76, 50 62, 46 40" />
        <path d="M62 60 C 66 62, 68 62, 70 62" />
      </g>
      {blooms.map(([x, y, r], index) => (
        <g key={index}>
          <circle cx={x} cy={y} r={r} className={styles.gypBloom} />
          <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.45} className={styles.gypGlint} />
        </g>
      ))}
    </svg>
  );
}

/** Pearl-white petals falling over the page: fixed positions so server and client agree. */
const PETALS = [
  [6, 0, 13, 0.9], [18, 4.2, 16, 0.7], [31, 8.5, 14, 1], [44, 2.1, 18, 0.8], [57, 6.3, 15, 0.95], [69, 10.4, 17, 0.75],
  [81, 1.4, 14, 0.85], [92, 5.6, 19, 0.7], [24, 12.2, 16, 0.8], [75, 13.6, 15, 0.9],
] as const;

export function Petals({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn(styles.petals, className)}>
      {PETALS.map(([left, delay, duration, scale], index) => (
        <i key={index} style={{ left: `${left}%`, '--d': `${delay}s`, '--t': `${duration}s`, '--s': scale } as CSSProperties} />
      ))}
    </span>
  );
}

/** The silk the whole template sits on: soft diagonal folds with a slow sheen. */
export function Silk({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn(styles.silk, className)}>
      <span className={styles.silkFolds} />
      <span className={styles.silkSheen} />
    </span>
  );
}
