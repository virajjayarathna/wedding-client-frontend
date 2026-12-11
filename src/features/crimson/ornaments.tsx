'use client';

import { m, useReducedMotion } from 'framer-motion';
import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Rise, SplitText } from './fx';
import styles from './crimson.module.css';

/*
 * Decorative SVG for template 5. All of it is aria-hidden and coloured from
 * the theme's tokens, so it follows the couple's palette.
 */

const GOLD_LIGHT = 'color-mix(in srgb, var(--ornament) 30%, var(--card))';
const GOLD = 'var(--ornament)';
const GOLD_DEEP = 'var(--primary-deep)';

function GoldGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" style={{ stopColor: GOLD_LIGHT }} />
      <stop offset="0.45" style={{ stopColor: GOLD }} />
      <stop offset="0.7" style={{ stopColor: GOLD_LIGHT }} />
      <stop offset="1" style={{ stopColor: GOLD_DEEP }} />
    </linearGradient>
  );
}

const fixed = (value: number) => value.toFixed(2);

/** A hand-pressed wax outline: a circle with a slightly irregular, wavy edge. */
function waxBlob(cx: number, cy: number, base: number): string {
  const count = 36;
  const points = Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    const radius = base + 4.5 * Math.sin(5 * angle + 1) + 3 * Math.sin(9 * angle + 2) + 1.8 * Math.sin(14 * angle);
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)] as const;
  });
  const at = (index: number) => points[((index % count) + count) % count] ?? ([cx, cy] as const);
  const mid = (a: readonly [number, number], b: readonly [number, number]) => `${fixed((a[0] + b[0]) / 2)} ${fixed((a[1] + b[1]) / 2)}`;
  let d = `M ${mid(at(-1), at(0))}`;
  for (let index = 0; index < count; index += 1) {
    const point = at(index);
    d += ` Q ${fixed(point[0])} ${fixed(point[1])} ${mid(point, at(index + 1))}`;
  }
  return `${d} Z`;
}

const WAX = waxBlob(100, 100, 82);
const HEART = 'M0 -9 C -3 -16, -17 -15, -17 -3 C -17 6, -7 13, 0 18 C 7 13, 17 6, 17 -3 C 17 -15, 3 -16, 0 -9 Z';

/** The red wax seal with an embossed heart (opening screen, footer stamp). */
export function WaxSeal({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-wax`} cx="0.36" cy="0.3" r="0.85">
          <stop offset="0" style={{ stopColor: 'var(--seal-light)' }} />
          <stop offset="0.55" style={{ stopColor: 'var(--seal)' }} />
          <stop offset="1" style={{ stopColor: 'var(--seal-dark)' }} />
        </radialGradient>
        <linearGradient id={`${id}-bevel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--seal-dark)' }} />
          <stop offset="0.5" style={{ stopColor: 'var(--seal)' }} />
          <stop offset="1" style={{ stopColor: 'var(--seal-light)' }} />
        </linearGradient>
        <linearGradient id={`${id}-bevel2`} x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--seal-dark)' }} />
          <stop offset="0.5" style={{ stopColor: 'var(--seal)' }} />
          <stop offset="1" style={{ stopColor: 'var(--seal-light)' }} />
        </linearGradient>
      </defs>

      <path d={WAX} fill={`url(#${id}-wax)`} />
      <path d={WAX} fill="none" style={{ stroke: 'var(--seal-dark)' }} strokeOpacity="0.5" strokeWidth="1.2" />

      {/* Pressed ring: a groove that catches light on one side, shadow on the other. */}
      <circle cx="100" cy="100" r="58" fill="none" stroke={`url(#${id}-bevel)`} strokeWidth="3" />
      <circle cx="100" cy="100" r="51" fill="none" stroke={`url(#${id}-bevel2)`} strokeWidth="1.6" />
      <circle cx="100" cy="100" r="48" style={{ fill: 'var(--seal)' }} fillOpacity="0.35" />

      <g transform="translate(100 100) scale(1.55)">
        <path d={HEART} transform="translate(0.8 1.2)" style={{ fill: 'var(--seal-dark)' }} opacity="0.65" />
        <path d={HEART} fill={`url(#${id}-wax)`} style={{ stroke: 'var(--seal-dark)' }} strokeWidth="0.5" />
        <ellipse cx="-7" cy="-5" rx="3" ry="5.2" fill="white" opacity="0.3" transform="rotate(-28 -7 -5)" />
      </g>
      <ellipse cx="70" cy="58" rx="20" ry="9" fill="white" opacity="0.16" transform="rotate(-32 70 58)" />
    </svg>
  );
}

/** Scroll crest at the top of the hero. Draws itself in once the envelope opens. */
export function Crest({ className, play }: { className?: string; play: boolean }) {
  const id = useId();
  const reduced = useReducedMotion();
  const half = 'M120 30 C 108 30, 104 18, 92 18 C 80 18, 76 30, 64 28 C 52 26, 50 14, 38 16 C 26 18, 22 30, 6 30';
  const draw = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: play ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 },
          transition: { duration: 1.6, delay, ease: [0.65, 0, 0.35, 1] as const },
        };
  return (
    <svg viewBox="0 0 240 48" className={className} aria-hidden="true" fill="none">
      <defs>
        <GoldGradient id={id} />
      </defs>
      <g stroke={`url(#${id})`} strokeWidth="1.5" strokeLinecap="round">
        <m.path d={half} {...draw(0.1)} />
        <m.path d={half} transform="matrix(-1 0 0 1 240 0)" {...draw(0.1)} />
        <m.path d="M92 18 C 96 10, 104 10, 104 16 M148 18 C 144 10, 136 10, 136 16" {...draw(0.9)} />
      </g>
      <g transform="translate(120 22)">
      <m.g
        fill={`url(#${id})`}
        initial={reduced ? false : { scale: 0, opacity: 0 }}
        animate={play || reduced ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.7 }}
        className="[transform-box:fill-box] [transform-origin:center]"
      >
        <path d="M0 -16 C 4 -8, 4 -2, 0 8 C -4 -2, -4 -8, 0 -16 Z" />
        <path d="M0 4 C 8 -4, 16 -2, 16 6 C 10 4, 6 6, 0 10 Z" />
        <path d="M0 4 C -8 -4, -16 -2, -16 6 C -10 4, -6 6, 0 10 Z" />
        <circle cy="14" r="2.2" />
      </m.g>
      </g>
    </svg>
  );
}

/** A few blush roses with leaves — the corner flowers on the story book. */
export function RoseSpray({ className, rotate = 0 }: { className?: string; rotate?: 0 | 90 | 180 | 270 }) {
  const id = useId();
  const rose = (x: number, y: number, scale: number) => (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle r="16" fill={`url(#${id}-rose)`} />
      <path d="M-10 -2 C -9 -11, 7 -13, 10 -3 C 12 6, 0 11, -7 6" fill="none" style={{ stroke: 'var(--seal)' }} strokeOpacity="0.5" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M-5 0 C -4 -6, 4 -6, 5 0 C 5 4, 0 7, -3 3" fill="none" style={{ stroke: 'var(--seal)' }} strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
      <circle r="1.6" style={{ fill: 'var(--seal)' }} fillOpacity="0.5" />
    </g>
  );
  return (
    <svg viewBox="0 0 120 120" className={className} style={{ transform: `rotate(${rotate}deg)` }} aria-hidden="true" fill="none">
      <defs>
        <radialGradient id={`${id}-rose`} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" style={{ stopColor: 'var(--card)' }} />
          <stop offset="1" style={{ stopColor: 'color-mix(in srgb, var(--seal) 22%, var(--card))' }} />
        </radialGradient>
      </defs>
      <g style={{ fill: 'var(--cr-leaf)' }} opacity="0.85">
        <ellipse cx="62" cy="52" rx="5" ry="12" transform="rotate(60 62 52)" />
        <ellipse cx="50" cy="66" rx="5" ry="12" transform="rotate(30 50 66)" />
        <ellipse cx="14" cy="52" rx="4.5" ry="11" transform="rotate(-40 14 52)" />
        <ellipse cx="92" cy="14" rx="4.5" ry="11" transform="rotate(75 92 14)" />
        <ellipse cx="40" cy="14" rx="4" ry="9" transform="rotate(-70 40 14)" />
      </g>
      <g style={{ fill: 'var(--card)' }} stroke="none">
        <circle cx="86" cy="42" r="3" />
        <circle cx="94" cy="34" r="2.2" />
        <circle cx="20" cy="94" r="3" />
        <circle cx="30" cy="104" r="2.2" />
      </g>
      {rose(34, 36, 1)}
      {rose(72, 24, 0.66)}
      {rose(22, 78, 0.62)}
    </svg>
  );
}

/** Two interlocked rings — the ceremony icon on the timeline. */
export function RingsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="9" cy="13" r="5.5" />
      <circle cx="15" cy="13" r="5.5" />
    </svg>
  );
}

/** Rule with a small star that unfurls from the centre as it scrolls in. */
export function Divider({ className, delay = 0 }: { className?: string; delay?: number }) {
  const reduced = useReducedMotion();
  const line = (origin: 'left' | 'right') => (
    <m.span
      className="block h-px w-11 bg-current opacity-70"
      style={{ transformOrigin: origin === 'left' ? 'right center' : 'left center' }}
      initial={reduced ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.9, delay: delay + 0.15, ease: [0.22, 1, 0.36, 1] }}
    />
  );
  return (
    <div aria-hidden="true" className={cn('flex items-center justify-center gap-2.5 text-ornament', className)}>
      {line('left')}
      <m.svg
        viewBox="0 0 12 12"
        className="size-2.5"
        fill="currentColor"
        initial={reduced ? false : { scale: 0, rotate: -180 }}
        whileInView={{ scale: 1, rotate: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ type: 'spring', stiffness: 200, damping: 14, delay }}
      >
        <path d="M6 0 L7.2 4.8 L12 6 L7.2 7.2 L6 12 L4.8 7.2 L0 6 L4.8 4.8 Z" />
      </m.svg>
      {line('right')}
    </div>
  );
}

/** Eyebrow, two-tone title ("OUR" + crimson "STORY") whose letters rise in, divider. */
export function SectionTitle({ id, eyebrow, lead, accent, children }: { id: string; eyebrow: string; lead: string; accent: string; children?: ReactNode }) {
  return (
    <header className="mb-10 text-center">
      <Rise y={10}>
        <p className={styles.eyebrow}>{eyebrow}</p>
      </Rise>
      <h2 id={id} className={cn(styles.display, 'mt-3 text-[clamp(1.6rem,7vw,2.1rem)]')}>
        <SplitText text={lead} delay={0.1} /> <SplitText text={accent} className={styles.crimson} delay={0.1 + lead.length * 0.04} />
      </h2>
      <Divider className="mt-4" delay={0.3} />
      {children}
    </header>
  );
}
