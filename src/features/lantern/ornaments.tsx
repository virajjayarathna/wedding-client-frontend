import Image from 'next/image';
import { useId, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import styles from './lantern.module.css';

/** The painting: couple under a lantern-lit floral arch at dusk. 1199x1312 WebP. */
export const SCENE_SRC = '/templates/lantern/scene.webp';

/**
 * A six-sided brass garden lantern, drawn to match the ones in the painting.
 * The glass and flame follow the nearest `[data-lit]` (see lantern.module.css).
 * `candle={false}` leaves the glass empty, for lanterns that hold a number.
 */
export function Lantern({ className, candle = true }: { className?: string; candle?: boolean }) {
  const id = useId();
  const brass = `url(#${id}-brass)`;
  return (
    <svg viewBox="0 0 120 190" className={cn(styles.lantern, className)} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--ln-brass-deep)' }} />
          <stop offset="0.4" style={{ stopColor: 'var(--ln-brass-light)' }} />
          <stop offset="1" style={{ stopColor: 'var(--ln-brass-deep)' }} />
        </linearGradient>
        <radialGradient id={`${id}-light`} cx="0.5" cy="0.6" r="0.75">
          <stop offset="0" style={{ stopColor: 'var(--ln-flame-core)' }} />
          <stop offset="1" style={{ stopColor: 'var(--ln-flame)' }} />
        </radialGradient>
      </defs>
      <circle cx="60" cy="9" r="6.5" style={{ stroke: 'var(--ln-brass)' }} strokeWidth="2.5" />
      <path d="M56 16 H64 L66 26 H54 Z" fill={brass} />
      <path d="M50 26 H70 L92 60 H28 Z" fill={brass} />
      <path d="M50 26 L44 60 M70 26 L76 60" style={{ stroke: 'var(--ln-brass-deep)' }} strokeOpacity="0.45" />
      <rect x="22" y="59" width="76" height="7" rx="2" fill={brass} />
      <path d="M27 66 H93 L86 164 H34 Z" className={styles.glassDark} />
      <path d="M27 66 H93 L86 164 H34 Z" className={styles.glassLit} fill={`url(#${id}-light)`} />
      {candle && (
        <>
          <rect x="51" y="130" width="18" height="34" rx="3" style={{ fill: 'var(--ln-wax)' }} />
          <path d="M60 98 C 70 112, 68 127, 60 127 C 52 127, 50 112, 60 98 Z" className={styles.flame} />
          <path d="M44 66 L47 164 M76 66 L73 164" style={{ stroke: 'var(--ln-brass)' }} strokeWidth="1.8" />
        </>
      )}
      <path d="M27 66 L34 164 M93 66 L86 164" style={{ stroke: 'var(--ln-brass)' }} strokeWidth="3" />
      <rect x="28" y="163" width="64" height="8" rx="2" fill={brass} />
      <path d="M36 171 H84 L80 180 H40 Z" fill={brass} />
      <circle cx="60" cy="184" r="3.5" style={{ fill: 'var(--ln-brass)' }} />
    </svg>
  );
}

export type Detail = 'bouquet' | 'lake' | 'lanterns' | 'path' | 'roses';

/** A small oval detail cut from the painting. Decorative. */
export function Cameo({ detail, className }: { detail: Detail; className?: string }) {
  return (
    <span aria-hidden="true" className={cn(styles.cameo, className)}>
      <span className={styles.cameoImage}>
        <Image src={`/templates/lantern/detail-${detail}.webp`} alt="" fill sizes="10rem" className="object-cover" />
      </span>
    </span>
  );
}

/** Section opener: an oval detail of the painting with the title set large beside it. */
export function SectionTitle({ id, detail, children, flip = false }: { id: string; detail: Detail; children: string; flip?: boolean }) {
  return (
    <div className={styles.title} data-flip={flip}>
      <Cameo detail={detail} />
      <h2 id={id} className={cn(styles.display, styles.titleText)}>
        {children}
      </h2>
    </div>
  );
}

const FIREFLIES = Array.from({ length: 9 }, (_, index) => ({
  '--x': `${(index * 41 + 8) % 96}%`,
  '--y': `${(index * 29 + 10) % 84}%`,
  '--s': `${3 + ((index * 5) % 4)}px`,
  '--dur': `${5 + ((index * 3) % 5)}s`,
  '--delay': `${-((index * 17) % 70) / 10}s`,
  '--dx': `${(index % 2 ? 1 : -1) * (10 + ((index * 7) % 22))}px`,
}));

/** Slow points of warm light. Deterministic, so the server HTML matches. */
export function Fireflies({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn(styles.fireflies, className)}>
      {FIREFLIES.map((style, index) => (
        <i key={index} style={style as CSSProperties} />
      ))}
    </div>
  );
}
