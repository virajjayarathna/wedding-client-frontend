import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import styles from './heirloom.module.css';

/*
 * Decorative SVG for template 3. All purely ornamental (aria-hidden) and
 * coloured from the theme's ornament tokens, so they follow the couple's
 * palette. Gradient ids come from useId — two seals on one page never clash.
 */

const GOLD_LIGHT = 'color-mix(in srgb, var(--ornament) 30%, var(--card))';
const GOLD = 'var(--ornament)';
const GOLD_DEEP = 'var(--primary-deep)';

function GoldGradient({ id, angle = 'diagonal' }: { id: string; angle?: 'diagonal' | 'vertical' }) {
  const coords = angle === 'vertical' ? { x1: '0', y1: '0', x2: '0', y2: '1' } : { x1: '0', y1: '0', x2: '1', y2: '1' };
  return (
    <linearGradient id={id} {...coords}>
      <stop offset="0" style={{ stopColor: GOLD_LIGHT }} />
      <stop offset="0.45" style={{ stopColor: GOLD }} />
      <stop offset="0.7" style={{ stopColor: GOLD_LIGHT }} />
      <stop offset="1" style={{ stopColor: GOLD_DEEP }} />
    </linearGradient>
  );
}

/** Closed scalloped ring: `lobes` outward-bulging arcs around (cx, cy). */
function scallopPath(cx: number, cy: number, radius: number, lobes: number): string {
  const step = (Math.PI * 2) / lobes;
  const arc = Math.sin(step / 2) * radius * 1.06;
  const point = (index: number) => {
    const angle = index * step - Math.PI / 2;
    return `${(cx + radius * Math.cos(angle)).toFixed(2)} ${(cy + radius * Math.sin(angle)).toFixed(2)}`;
  };
  let d = `M ${point(0)}`;
  for (let index = 1; index <= lobes; index += 1) d += ` A ${arc.toFixed(2)} ${arc.toFixed(2)} 0 0 1 ${point(index)}`;
  return `${d} Z`;
}

const HEART = 'M0 -8 C -3 -15, -16 -14, -16 -3 C -16 6, -6 12, 0 17 C 6 12, 16 6, 16 -3 C 16 -14, 3 -15, 0 -8 Z';
const LOBES = 10;
const OUTER = scallopPath(100, 100, 74, LOBES);
const INNER = scallopPath(100, 100, 66, LOBES);

/** The scalloped gold-and-ivory seal with a raised heart (opening screen). */
export function GoldSeal({ className }: { className?: string }) {
  const id = useId();
  const gold = `${id}-gold`;
  const face = `${id}-face`;
  const heart = `${id}-heart`;
  const positions = Array.from({ length: LOBES }, (_, index) => (index * 360) / LOBES);

  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <defs>
        <GoldGradient id={gold} />
        <GoldGradient id={heart} angle="vertical" />
        <radialGradient id={face} cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" style={{ stopColor: 'var(--card)' }} />
          <stop offset="1" style={{ stopColor: 'color-mix(in srgb, var(--primary-light) 45%, var(--card))' }} />
        </radialGradient>
      </defs>

      <path d={OUTER} fill={`url(#${face})`} stroke={`url(#${gold})`} strokeWidth="5" />
      <path d={INNER} fill="none" stroke={`url(#${gold})`} strokeWidth="1.6" />
      <circle cx="100" cy="100" r="43" fill="none" stroke={`url(#${gold})`} strokeWidth="1.4" />

      {/* Fan motifs in each lobe, pearls between them. */}
      {positions.map((deg) => (
        <g key={deg} transform={`rotate(${deg} 100 100)`}>
          <g transform={`rotate(${180 / LOBES} 100 100) translate(100 44)`} stroke={`url(#${gold})`} strokeWidth="1.2" fill="none" strokeLinecap="round">
            <path d="M0 6 L0 -6 M0 6 L-5.5 -4 M0 6 L5.5 -4 M0 6 L-9 0 M0 6 L9 0" />
            <path d="M -3 6 A 3 3 0 0 1 3 6" />
            {[[0, -6], [-5.5, -4], [5.5, -4], [-9, 0], [9, 0]].map(([x, y]) => (
              <circle key={`${x}`} cx={x} cy={y} r="1.3" fill={`url(#${gold})`} stroke="none" />
            ))}
          </g>
          <circle cx="100" cy="31" r="2.4" style={{ fill: 'var(--card)' }} stroke={`url(#${gold})`} strokeWidth="0.8" />
        </g>
      ))}

      <g transform="translate(100 100) scale(1.35)">
        <path d={HEART} fill={`url(#${heart})`} stroke={GOLD_DEEP} strokeWidth="0.6" />
        <ellipse cx="-7" cy="-5" rx="3.2" ry="5" style={{ fill: 'var(--card)' }} opacity="0.55" transform="rotate(-25 -7 -5)" />
      </g>
    </svg>
  );
}

/** Top-left corner vine for the hero frame (mirrored for the right). */
export function CornerVine({ className }: { className?: string }) {
  const id = useId();
  const leaves = [
    [22, 40, -35],
    [14, 72, -60],
    [18, 104, 20],
    [10, 138, -40],
    [14, 172, 25],
    [56, 14, 30],
    [84, 12, -20],
  ] as const;
  const flowers = [
    [30, 26],
    [12, 92],
    [20, 156],
  ] as const;
  return (
    <svg viewBox="0 0 120 220" className={className} aria-hidden="true" fill="none">
      <defs>
        <GoldGradient id={id} />
      </defs>
      <path d="M116 8 C 70 6, 28 14, 16 52 C 6 86, 18 120, 10 160 C 6 182, 10 200, 8 216" stroke={`url(#${id})`} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M100 18 C 70 20, 40 28, 30 50" stroke={`url(#${id})`} strokeWidth="0.9" strokeLinecap="round" />
      {leaves.map(([x, y, rotate]) => (
        <ellipse
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          rx="4"
          ry="9"
          transform={`rotate(${rotate} ${x} ${y})`}
          style={{ fill: 'color-mix(in srgb, var(--primary-deep) 45%, var(--primary-light))' }}
          opacity="0.75"
        />
      ))}
      {flowers.map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse key={deg} cx="0" cy="-4.5" rx="2.6" ry="4.2" transform={`rotate(${deg})`} style={{ fill: 'var(--card)' }} stroke={`url(#${id})`} strokeWidth="0.6" />
          ))}
          <circle r="1.6" fill={`url(#${id})`} />
        </g>
      ))}
    </svg>
  );
}

/** Symmetric scroll crest at the top centre of the hero. */
export function Crest({ className }: { className?: string }) {
  const id = useId();
  const half = 'M120 30 C 108 30, 104 18, 92 18 C 80 18, 76 30, 64 28 C 52 26, 50 14, 38 16 C 26 18, 22 30, 6 30';
  return (
    <svg viewBox="0 0 240 48" className={className} aria-hidden="true" fill="none">
      <defs>
        <GoldGradient id={id} />
      </defs>
      <g stroke={`url(#${id})`} strokeWidth="1.5" strokeLinecap="round">
        <path d={half} />
        <path d={half} transform="matrix(-1 0 0 1 240 0)" />
        <path d="M92 18 C 96 10, 104 10, 104 16 M148 18 C 144 10, 136 10, 136 16" />
      </g>
      <g transform="translate(120 22)" fill={`url(#${id})`}>
        <path d="M0 -16 C 4 -8, 4 -2, 0 8 C -4 -2, -4 -8, 0 -16 Z" />
        <path d="M0 4 C 8 -4, 16 -2, 16 6 C 10 4, 6 6, 0 10 Z" />
        <path d="M0 4 C -8 -4, -16 -2, -16 6 C -10 4, -6 6, 0 10 Z" />
        <circle cy="14" r="2.2" />
      </g>
    </svg>
  );
}

/** Paisley-and-scroll corner for the story book cover; rotate for the others. */
export function PaisleyCorner({ className, rotate = 0 }: { className?: string; rotate?: 0 | 90 | 180 | 270 }) {
  const id = useId();
  return (
    <svg viewBox="0 0 100 100" className={className} style={{ transform: `rotate(${rotate}deg)` }} aria-hidden="true" fill="none">
      <defs>
        <GoldGradient id={id} />
      </defs>
      <g stroke={`url(#${id})`} strokeWidth="1.4" strokeLinecap="round">
        <path d="M30 14 C 48 6, 66 18, 60 34 C 54 50, 30 46, 30 30 C 30 20, 42 18, 46 26" />
        <path d="M30 14 C 22 18, 14 30, 18 46 C 22 60, 34 66, 40 62" />
        <path d="M6 6 C 30 4, 70 6, 94 8 M6 6 C 4 30, 6 70, 8 94" />
        <path d="M60 34 C 72 34, 82 26, 86 16 M18 46 C 18 60, 12 74, 14 86" />
      </g>
      <g fill={`url(#${id})`}>
        <circle cx="44" cy="30" r="3" />
        <circle cx="86" cy="16" r="2" />
        <circle cx="14" cy="86" r="2" />
        <circle cx="70" cy="8" r="1.5" />
        <circle cx="8" cy="70" r="1.5" />
      </g>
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

/** Thin rule with a small star — under every section title. */
export function Divider({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn(styles.divider, className)}>
      <svg viewBox="0 0 12 12" className="size-2.5" fill="currentColor">
        <path d="M6 0 L7.2 4.8 L12 6 L7.2 7.2 L6 12 L4.8 7.2 L0 6 L4.8 4.8 Z" />
      </svg>
    </div>
  );
}

/** Eyebrow, two-tone display title ("OUR" + gold "STORY"), divider. */
export function SectionTitle({ id, eyebrow, lead, accent, children }: { id: string; eyebrow: string; lead: string; accent: string; children?: ReactNode }) {
  return (
    <header className="mb-10 text-center">
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2 id={id} className={cn(styles.display, 'mt-3 text-[clamp(1.6rem,7vw,2.1rem)]')}>
        {lead} <span className={styles.accent}>{accent}</span>
      </h2>
      <Divider className="mt-4" />
      {children}
    </header>
  );
}
