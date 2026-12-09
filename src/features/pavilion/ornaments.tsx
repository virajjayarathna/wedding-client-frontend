import { useId, type ReactNode } from 'react';
import { Reveal } from '@/components/layout/reveal';
import { cn } from '@/lib/utils';
import styles from './pavilion.module.css';

/*
 * Decorative SVG for template 4. Every piece is ornamental (aria-hidden) and
 * painted from the theme's semantic tokens, so it follows the couple's
 * palette. Gradient ids come from useId — two medallions never clash.
 */

const GOLD_LIGHT = 'color-mix(in srgb, var(--ornament) 35%, var(--card))';
const GOLD = 'var(--ornament)';
const GOLD_DEEP = 'var(--primary-deep)';

function Foil({ id, vertical = false }: { id: string; vertical?: boolean }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={vertical ? '0' : '1'} y2="1">
      <stop offset="0" style={{ stopColor: GOLD_LIGHT }} />
      <stop offset="0.4" style={{ stopColor: GOLD }} />
      <stop offset="0.62" style={{ stopColor: GOLD_DEEP }} />
      <stop offset="0.82" style={{ stopColor: GOLD_LIGHT }} />
      <stop offset="1" style={{ stopColor: GOLD }} />
    </linearGradient>
  );
}

/** One pointed lotus petal, base at the origin, tip up. */
const PETAL = 'M0 0 C -12 -7, -12 -19, 0 -30 C 12 -19, 12 -7, 0 0 Z';

/** Front-on lotus: three upright petals, two reclining, a waterline. */
function LotusShape({ stroke, fill }: { stroke: string; fill?: string }) {
  return (
    <g stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" fill={fill ?? 'none'}>
      <path d="M0 0 C -9 -12, -9 -28, 0 -40 C 9 -28, 9 -12, 0 0 Z" />
      <path d="M0 0 C -14 -5, -22 -18, -20 -32 C -10 -26, -3 -14, 0 0 Z" />
      <path d="M0 0 C 14 -5, 22 -18, 20 -32 C 10 -26, 3 -14, 0 0 Z" />
      <path d="M0 0 C -16 2, -30 -4, -36 -16 C -22 -16, -9 -9, 0 0 Z" />
      <path d="M0 0 C 16 2, 30 -4, 36 -16 C 22 -16, 9 -9, 0 0 Z" />
      <path d="M-30 6 Q -15 2 0 6 T 30 6" fill="none" />
    </g>
  );
}

/** Small standalone lotus glyph (crest, stamp, dividers). */
export function Lotus({ className }: { className?: string }) {
  return (
    <svg viewBox="-40 -44 80 54" className={className} aria-hidden="true">
      <LotusShape stroke="currentColor" />
    </svg>
  );
}

/**
 * The gatefold's medallion: a ring of sixteen lotus petals around a foil
 * disc, a lotus at its heart and the couple's initials beneath it.
 */
export function Medallion({ monogram, className }: { monogram?: string; className?: string }) {
  const id = useId();
  const foil = `${id}-foil`;
  const foilV = `${id}-foilv`;
  const face = `${id}-face`;
  const petals = Array.from({ length: 16 }, (_, index) => index * 22.5);

  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <defs>
        <Foil id={foil} />
        <Foil id={foilV} vertical />
        <radialGradient id={face} cx="0.42" cy="0.38" r="0.75">
          <stop offset="0" style={{ stopColor: 'var(--card)' }} />
          <stop offset="1" style={{ stopColor: 'color-mix(in srgb, var(--primary-light) 55%, var(--card))' }} />
        </radialGradient>
      </defs>

      {/* Petal bases sit under the disc's rim; tips point outward. */}
      {petals.map((deg) => (
        <g key={deg} transform={`rotate(${deg} 100 100) translate(100 48)`}>
          <path d={PETAL} transform="scale(1, 1.02)" fill={`url(#${foilV})`} />
        </g>
      ))}
      {petals.map((deg) => (
        <g key={`in-${deg}`} transform={`rotate(${deg + 11.25} 100 100) translate(100 48)`}>
          <path d={PETAL} transform="scale(0.62, 0.7)" style={{ fill: 'var(--card)' }} stroke={`url(#${foil})`} strokeWidth="1.4" />
        </g>
      ))}

      <circle cx="100" cy="100" r="58" fill={`url(#${foil})`} />
      <circle cx="100" cy="100" r="53" fill={`url(#${face})`} />
      <circle cx="100" cy="100" r="48" fill="none" stroke={`url(#${foil})`} strokeWidth="0.9" strokeDasharray="1.5 3" />

      <g transform={monogram ? 'translate(100 98) scale(0.62)' : 'translate(100 112) scale(0.85)'}>
        <LotusShape stroke={`url(#${foil})`} />
      </g>
      {monogram && (
        <text
          x="100"
          y="128"
          textAnchor="middle"
          fontSize="20"
          letterSpacing="2"
          style={{ fill: 'var(--primary-ink)', fontFamily: 'var(--ff-cormorant), serif', fontWeight: 600 }}
        >
          {monogram}
        </text>
      )}
    </svg>
  );
}

/** A Sri Lankan standing brass oil lamp (pahana) with a flickering flame. */
export function OilLamp({ className, flicker = true }: { className?: string; flicker?: boolean }) {
  const id = useId();
  const foil = `${id}-foil`;
  return (
    <svg viewBox="0 0 40 120" className={className} aria-hidden="true">
      <defs>
        <Foil id={foil} />
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.6" r="0.5">
          <stop offset="0" style={{ stopColor: 'color-mix(in srgb, var(--ornament) 60%, var(--card))', stopOpacity: 0.8 }} />
          <stop offset="1" style={{ stopColor: 'var(--card)', stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <ellipse cx="20" cy="17" rx="16" ry="14" fill={`url(#${id}-glow)`} />
      <path className={flicker ? styles.flame : undefined} d="M20 6 C 16 12, 16.5 18, 20 21 C 23.5 18, 24 12, 20 6 Z" fill={`url(#${foil})`} />
      <path d="M6 22 Q 20 32 34 22 L 32 26 Q 20 34 8 26 Z" fill={`url(#${foil})`} />
      <rect x="17" y="30" width="6" height="8" rx="2" fill={`url(#${foil})`} />
      <ellipse cx="20" cy="40" rx="6" ry="3" fill={`url(#${foil})`} />
      <rect x="18" y="42" width="4" height="40" fill={`url(#${foil})`} />
      <ellipse cx="20" cy="56" rx="4.5" ry="2.2" fill={`url(#${foil})`} />
      <ellipse cx="20" cy="70" rx="5" ry="2.4" fill={`url(#${foil})`} />
      <path d="M14 84 Q 20 80 26 84 L 28 96 Q 20 100 12 96 Z" fill={`url(#${foil})`} />
      <path d="M6 112 Q 20 98 34 112 L 34 116 L 6 116 Z" fill={`url(#${foil})`} />
    </svg>
  );
}

/** line · lotus · line under every section title. */
export function LotusDivider({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('flex items-center justify-center gap-3 text-ornament', className)}>
      <span className={cn(styles.foilRule, 'w-14')} />
      <Lotus className="h-4 w-6" />
      <span className={cn(styles.foilRule, 'w-14')} />
    </div>
  );
}

/** Eyebrow, "Lead <script accent>", lotus divider — the shared section header. */
export function SectionTitle({ id, eyebrow, lead, accent }: { id: string; eyebrow: ReactNode; lead: string; accent: string }) {
  return (
    <Reveal className="mb-12 text-center">
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2 id={id} className={cn(styles.title, 'mt-3')}>
        {lead} <span className={styles.script}>{accent}</span>
      </h2>
      <LotusDivider className="mt-5" />
    </Reveal>
  );
}

/** A circular postmark with wavy cancellation lines (venue postcard). */
export function Postmark({ label, className }: { label: string; className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <path id={`${id}-ring`} d="M50 50 m -34 0 a 34 34 0 1 1 68 0 a 34 34 0 1 1 -68 0" />
      </defs>
      <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="50" cy="50" r="26" fill="none" stroke="currentColor" strokeWidth="1" />
      <text fontSize="8.5" letterSpacing="2.2" fill="currentColor" style={{ fontFamily: 'var(--font-sans)', textTransform: 'uppercase' }}>
        <textPath href={`#${id}-ring`}>{label}</textPath>
      </text>
      <g transform="translate(50 56) scale(0.42)">
        <LotusShape stroke="currentColor" />
      </g>
    </svg>
  );
}
