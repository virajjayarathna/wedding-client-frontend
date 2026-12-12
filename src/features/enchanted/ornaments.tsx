'use client';

import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import styles from './enchanted.module.css';

export const DOOR_CLOSED_SRC = '/templates/enchanted/door-closed.webp';
export const DOOR_OPEN_SRC = '/templates/enchanted/door-open.webp';
export const FRAME_TOP_SRC = '/templates/enchanted/frame-top.webp';
export const FRAME_BOTTOM_SRC = '/templates/enchanted/frame-bottom.webp';

/**
 * Marks a block as seen the first time it scrolls into view, so its CSS
 * choreography (`[data-seen='true'] …` in the module) can play. Same contract
 * as components/layout/reveal.tsx: nothing is hidden in the server HTML, and
 * only blocks that start below the fold, after hydration and with motion on,
 * are ever set to `false` first. The attribute goes straight to the DOM, so
 * there is nothing to mismatch on hydration.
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

type InViewTag = 'div' | 'li' | 'ol' | 'ul' | 'header' | 'article' | 'figure' | 'p';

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

/** Gold rule — small diamond — crimson diamond — small diamond — gold rule. */
export function Divider({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn(styles.divider, className)}>
      <span className={styles.dividerRule} />
      <span className={styles.dividerDot} />
      <span className={styles.dividerGem} />
      <span className={styles.dividerDot} />
      <span className={cn(styles.dividerRule, styles.dividerRuleEnd)} />
    </span>
  );
}

/** Eyebrow in tracked gold capitals, an italic title that rises word by word, a divider. */
export function SectionTitle({ id, eyebrow, children }: { id: string; eyebrow: string; children: string }) {
  const ref = useSeen<HTMLElement>();
  const words = children.split(/\s+/).filter(Boolean);
  return (
    <header ref={ref} className={styles.title}>
      <span aria-hidden="true" className={styles.titleSpark}>
        <span />
        <span />
        <span />
      </span>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2 id={id} className={styles.titleText}>
        {words.map((word, index) => (
          <span key={`${word}-${index}`} className={styles.word} style={{ '--i': index } as CSSProperties}>
            {word}
            {index < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </h2>
      <Divider className={styles.titleDivider} />
    </header>
  );
}

/** The thin gold corner brackets the design puts on every card. */
export function Corners() {
  return (
    <span aria-hidden="true" className={styles.corners}>
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

/** A round crimson medallion with a gold rim, holding an icon or a year. */
export function Medallion({ children, className, tone = 'wine' }: { children: ReactNode; className?: string; tone?: 'wine' | 'gold' }) {
  return (
    <span aria-hidden="true" className={cn(styles.medallion, tone === 'gold' && styles.medallionGold, className)}>
      {children}
    </span>
  );
}

/** Wing colours live in the module as `--en-bf-<tone>-<light|deep|glow>`. */
const WING_TONES = ['red', 'ember', 'rose'] as const;
export type WingTone = (typeof WING_TONES)[number];

/**
 * A red butterfly, drawn small. The two wing pairs are separate groups so
 * CSS can flap them (`.wingLeft` / `.wingRight` fold towards the body).
 */
export function ButterflyArt({ tone = 'red', className }: { tone?: WingTone; className?: string }) {
  const id = `en-bf-${tone}`;
  const wing = (
    <>
      <path d="M20 14 C 15 4, 5 -1, 2.5 4 C 0.5 8, 4 14, 9 15.5 C 13 16.5, 17 15.8, 20 15 Z" fill={`url(#${id})`} className={styles.wingEdge} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M20 16 C 15 17, 8 19.5, 7.5 25 C 7.2 29, 12 30, 15 26.5 C 17.5 23.5, 19.2 19.5, 20 17 Z" fill={`url(#${id})`} className={styles.wingEdge} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M19 14.5 L 6 6 M19 15 L 4 11 M19 16.5 L 10 25" fill="none" className={styles.wingEdge} strokeWidth="0.8" opacity="0.75" />
      <circle cx="4.2" cy="6" r="0.9" className={styles.wingSpot} />
      <circle cx="3.3" cy="9.5" r="0.8" className={styles.wingSpot} />
      <circle cx="9.5" cy="27.5" r="0.8" className={styles.wingSpot} />
    </>
  );
  return (
    <svg viewBox="0 0 40 32" className={cn(styles.butterfly, className)} aria-hidden="true" focusable="false">
      <g className={styles.wingLeft}>{wing}</g>
      <g className={styles.wingRight}>
        <g transform="translate(40 0) scale(-1 1)">{wing}</g>
      </g>
      <path d="M20 9.5 C 21.2 12, 21.2 22, 20 25 C 18.8 22, 18.8 12, 20 9.5 Z" className={styles.wingBody} />
      <path d="M19.6 10 Q 17.5 6 16 4.5 M20.4 10 Q 22.5 6 24 4.5" className={styles.wingEdge} strokeWidth="0.7" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The wing gradients, defined once for every butterfly on the page (a
 * gradient inside a hidden SVG stops painting in some browsers, so they live
 * here, in a zero-size SVG that is always rendered).
 */
export function ButterflyDefs() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
      <defs>
        {WING_TONES.map((tone) => (
          <radialGradient key={tone} id={`en-bf-${tone}`} cx="0.8" cy="0.5" r="0.9">
            <stop offset="0" style={{ stopColor: `var(--en-bf-${tone}-glow)` }} />
            <stop offset="0.45" style={{ stopColor: `var(--en-bf-${tone}-light)` }} />
            <stop offset="1" style={{ stopColor: `var(--en-bf-${tone}-deep)` }} />
          </radialGradient>
        ))}
      </defs>
    </svg>
  );
}

/** "12th December 2026": the day with its ordinal raised, as the design prints it. */
export function OrdinalDate({ iso, className }: { iso: string; className?: string }) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Colombo', day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
  const day = Number(get('day'));
  const suffix = day % 10 === 1 && day !== 11 ? 'st' : day % 10 === 2 && day !== 12 ? 'nd' : day % 10 === 3 && day !== 13 ? 'rd' : 'th';
  return (
    <time dateTime={iso} className={className}>
      {day}
      <sup className={styles.ordinal}>{suffix}</sup> {get('month')} {get('year')}
    </time>
  );
}

/** Initials for the monogram ("A & D"), safe with non-Latin names. */
export function initials([first, second]: [string, string]): string {
  const firstLetter = (name: string) => Array.from(name.trim())[0]?.toUpperCase() ?? '';
  return `${firstLetter(first)} & ${firstLetter(second)}`;
}
