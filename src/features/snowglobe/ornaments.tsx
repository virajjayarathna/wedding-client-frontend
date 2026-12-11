import Image from 'next/image';
import { useId, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import styles from './snowglobe.module.css';

/** The valley at night: chapel, couple on the lantern-lit path. 1080x2100 WebP. */
export const SCENE_SRC = '/templates/snowglobe/scene.webp';
/** The chapel and the couple, cropped square for the inside of the globe. */
export const CHAPEL_SRC = '/templates/snowglobe/globe.webp';
export const PINE_SRC = '/templates/snowglobe/pine.webp';

/** The couple's initials, for the plate on the globe's stand. */
export function initials(names: readonly [string, string]): string {
  return names.map((name) => (Array.from(name.trim())[0] ?? '').toUpperCase()).join(' & ');
}

const FLURRY = Array.from({ length: 22 }, (_, index) => ({
  '--x': `${(index * 43 + 7) % 100}%`,
  '--s': `${2 + ((index * 5) % 4)}px`,
  '--dur': `${5 + ((index * 7) % 6)}s`,
  '--delay': `${-((index * 29) % 110) / 10}s`,
  '--dx': `${(index % 2 ? 1 : -1) * (6 + ((index * 11) % 26))}px`,
}));

/**
 * The snow globe: the painted chapel under glass, snow falling in CSS, and a
 * stand whose metal and engraved plate take the couple's accent colour.
 * Decorative. Sized by its container's width.
 */
export function SnowGlobe({ monogram, priority = false, className }: { monogram: string; priority?: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={cn(styles.globe, className)}>
      <span className={styles.glass}>
        <Image src={CHAPEL_SRC} alt="" fill preload={priority} fetchPriority={priority ? 'high' : undefined} sizes="20rem" className="object-cover" />
        <span className={styles.flurry}>
          {FLURRY.map((style, index) => (
            <i key={index} style={style as CSSProperties} />
          ))}
        </span>
        <span className={styles.shine} />
      </span>
      <Stand monogram={monogram} />
    </span>
  );
}

const SCROLLS = 'M100 88 C 84 96, 70 92, 68 82 C 67 74, 78 72, 79 79 M92 78 C 84 70, 72 62, 66 66 M84 94 C 72 102, 56 100, 48 94 C 42 89, 50 84, 53 89';
const BODY = 'M74 42 C 74 66, 44 82, 24 98 Q 150 134 276 98 C 256 82, 226 66, 226 42 Q 150 62 74 42 Z';

function Stand({ monogram }: { monogram: string }) {
  const id = useId();
  const metal = `url(#${id}-metal)`;
  return (
    <svg viewBox="0 0 300 136" className={styles.stand} fill="none">
      <defs>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--sg-metal-deep)' }} />
          <stop offset="0.22" style={{ stopColor: 'var(--sg-metal-light)' }} />
          <stop offset="0.5" style={{ stopColor: 'var(--sg-metal)' }} />
          <stop offset="0.76" style={{ stopColor: 'var(--sg-metal-light)' }} />
          <stop offset="1" style={{ stopColor: 'var(--sg-metal-deep)' }} />
        </linearGradient>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--sg-ink)', stopOpacity: 0.6 }} />
          <stop offset="0.4" style={{ stopColor: 'var(--sg-ink)', stopOpacity: 0.08 }} />
          <stop offset="1" style={{ stopColor: 'var(--sg-ink)', stopOpacity: 0.5 }} />
        </linearGradient>
      </defs>
      <path d={BODY} fill={metal} />
      <path d={BODY} fill={`url(#${id}-shade)`} />
      <path d="M68 22 Q 150 44 232 22 L 236 42 Q 150 66 64 42 Z" fill={metal} />
      <path d="M18 96 Q 150 134 282 96 L 287 110 Q 150 150 13 110 Z" fill={metal} />
      <path d="M68 22 Q 150 44 232 22 M64 42 Q 150 66 236 42 M18 96 Q 150 134 282 96" style={{ stroke: 'var(--sg-ink)' }} strokeOpacity="0.35" />
      <path d="M70 25 Q 150 47 230 25 M20 99 Q 150 137 280 99" style={{ stroke: 'var(--sg-snow)' }} strokeOpacity="0.7" strokeWidth="1.2" />
      {/* Scrolls engraved either side of the plate: a dark cut with a lit lower edge. */}
      {[0, 1].map((edge) => (
        <g key={edge} transform={`translate(0 ${edge * 1.2})`} style={{ stroke: edge ? 'var(--sg-snow)' : 'var(--sg-ink)' }} strokeOpacity={0.5} strokeWidth="1.6" strokeLinecap="round">
          <path d={SCROLLS} />
          <path d={SCROLLS} transform="matrix(-1 0 0 1 300 0)" />
        </g>
      ))}
      <ellipse cx="150" cy="89" rx="44" ry="20" style={{ fill: 'var(--sg-ink)' }} />
      <ellipse cx="150" cy="89" rx="44" ry="20" stroke={metal} strokeWidth="2.5" />
      <text x="150" y="96" textAnchor="middle" className={styles.plate}>
        {monogram}
      </text>
    </svg>
  );
}

/** Snow settled along the top edge of whatever it sits in (`position: relative`). */
export function SnowCap({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 400 34" preserveAspectRatio="none" className={cn(styles.snowCap, className)}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.2" style={{ stopColor: 'var(--sg-snow)' }} />
          <stop offset="1" style={{ stopColor: 'var(--sg-ice)' }} />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id})`}
        d="M0 20 C 10 11, 28 10, 46 12 C 70 3, 98 2, 122 8 C 146 2, 176 5, 198 9 C 226 1, 262 1, 288 8 C 314 4, 342 6, 362 11 C 380 9, 394 13, 400 20 C 398 27, 388 28, 378 24 C 370 31, 356 31, 348 24 C 330 22, 316 23, 306 25 C 298 34, 284 33, 278 25 C 254 22, 230 22, 208 24 C 198 30, 186 29, 180 24 C 154 22, 130 22, 108 24 C 100 33, 86 33, 80 25 C 62 22, 46 23, 34 25 C 22 30, 4 29, 0 20 Z"
      />
    </svg>
  );
}

/** A section title in script, under a small snowflake. */
export function SectionTitle({ id, children, flake = true }: { id: string; children: string; flake?: boolean }) {
  return (
    <div className={styles.title}>
      {flake && <Flake className={styles.titleFlake} />}
      <h2 id={id} className={styles.titleText}>
        {children}
      </h2>
    </div>
  );
}

export function Flake({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="-24 -24 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={className}>
      {[0, 60, 120, 180, 240, 300].map((turn) => (
        <path key={turn} transform={`rotate(${turn})`} d="M0 0 V-21 M0 -9 L5 -14 M0 -9 L-5 -14 M0 -15 L3.6 -18.6 M0 -15 L-3.6 -18.6" />
      ))}
    </svg>
  );
}

// The wire hangs in two swags between three hooks, with a bulb every 32 units.
const BULBS = Array.from({ length: 13 }, (_, index) => ({
  x: 8 + index * 32,
  y: 10 + Math.round(Math.sin(((index % 6) / 6) * Math.PI) * 26),
  delay: `${-((index * 7) % 12) / 4}s`,
  tone: index % 3,
}));

/** A string of fairy lights, two swags across the screen. */
export function FairyLights() {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 64" className={styles.lights} fill="none">
      <path d="M-4 7 L 8 10 Q 104 62 200 10 Q 296 62 392 10 L 404 7" style={{ stroke: 'var(--sg-ice)' }} strokeOpacity="0.45" />
      {BULBS.map(({ x, y, delay, tone }) => (
        <g key={x} className={styles.bulb} data-tone={tone} style={{ animationDelay: delay }}>
          <circle cx={x} cy={y + 8} r="13" className={styles.bulbGlow} />
          <path d={`M${x - 2.4} ${y} h4.8 v3.4 h-4.8 Z`} style={{ fill: 'var(--sg-metal-deep)' }} />
          <path d={`M${x - 2.6} ${y + 3.2} C ${x - 6} ${y + 8}, ${x - 3.4} ${y + 15}, ${x} ${y + 15.5} C ${x + 3.4} ${y + 15}, ${x + 6} ${y + 8}, ${x + 2.6} ${y + 3.2} Z`} className={styles.bulbGlass} />
        </g>
      ))}
    </svg>
  );
}

const CROWN = [
  [148, 68, 5],
  [156, 63, 6],
  [166, 61, 7],
  [176, 63, 6],
  [185, 68, 5],
] as const;
const BOUQUET = [
  [170, 140, 7],
  [182, 134, 8],
  [193, 141, 7],
  [177, 147, 7],
  [187, 148, 7],
] as const;

/** Two snow people, newly wed: his top hat, her veil, and a wave hello. */
export function SnowCouple({ className }: { className?: string }) {
  const id = useId();
  const snow = `url(#${id}-snow)`;
  const twig = { stroke: 'var(--sg-twig)' };
  const coal = { fill: 'var(--sg-ink)' };
  const line = { stroke: 'var(--sg-ink)' };
  const hat = { fill: 'var(--sg-hat)' };
  return (
    <svg aria-hidden="true" viewBox="0 0 240 184" className={className} fill="none" strokeLinecap="round">
      <defs>
        <radialGradient id={`${id}-snow`} cx="0.36" cy="0.28" r="0.85">
          <stop offset="0.25" style={{ stopColor: 'var(--sg-snow)' }} />
          <stop offset="1" style={{ stopColor: 'var(--sg-ice-deep)' }} />
        </radialGradient>
      </defs>
      {/* Groom */}
      <g className={styles.wave}>
        <path d="M42 126 C 30 116, 20 106, 12 88 M18 99 L7 98 M14 92 L15 79" style={twig} strokeWidth="4" />
      </g>
      <circle cx="80" cy="138" r="46" fill={snow} />
      <circle cx="80" cy="74" r="31" fill={snow} />
      <path d="M58 98 Q80 110 103 97 L105 106 Q80 119 56 107 Z M58 103 L52 130 L64 132 L67 109 Z" style={{ fill: 'var(--sg-accent-deep)' }} />
      <path d="M54 128 v7 M58 130 v7 M62 131 v7" style={{ stroke: 'var(--sg-accent-deep)' }} strokeWidth="2.4" />
      <path d="M67 70 a3.4 3.4 0 1 0 6.8 0 a3.4 3.4 0 1 0 -6.8 0 M90 70 a3.4 3.4 0 1 0 6.8 0 a3.4 3.4 0 1 0 -6.8 0 M81 128 a3.2 3.2 0 1 0 6.4 0 a3.2 3.2 0 1 0 -6.4 0 M82 146 a3.2 3.2 0 1 0 6.4 0 a3.2 3.2 0 1 0 -6.4 0" style={coal} />
      <path d="M81 76 L104 82 L82 84 Z" style={{ fill: 'var(--sg-carrot)' }} />
      <path d="M69 88 Q80 96 92 89" style={line} strokeWidth="2.6" />
      <g transform="rotate(-7 80 46)">
        <path d="M59 50 L61 10 Q80 4 99 10 L101 50 Z" style={hat} />
        <path d="M59.6 38 L59 50 H101 L100.4 38 Q80 44 59.6 38 Z" style={{ fill: 'var(--sg-accent)' }} />
        <ellipse cx="80" cy="50" rx="34" ry="6.5" style={hat} />
        <path d="M64 10 Q80 2 96 10 Q98 14 90 13 Q80 9 70 14 Q62 15 64 10 Z" style={{ fill: 'var(--sg-snow)' }} />
      </g>
      {/* Bride */}
      <path d="M150 62 C 138 100, 132 140, 130 178 Q 168 190 214 178 C 208 138, 198 98, 184 62 Z" style={{ fill: 'var(--sg-snow)' }} fillOpacity="0.28" />
      <circle cx="168" cy="144" r="40" fill={snow} />
      <circle cx="167" cy="86" r="27" fill={snow} />
      <path d="M143 78 C 142 54, 158 48, 168 48 C 180 48, 193 56, 192 78 C 206 104, 212 142, 214 178 C 200 150, 194 110, 186 70 Q 168 58 149 70 C 146 80, 143 92, 140 106 Z" style={{ fill: 'var(--sg-snow)' }} fillOpacity="0.55" />
      {CROWN.map(([x, y, r], index) => (
        <circle key={x} cx={x} cy={y} r={r} style={{ fill: index % 2 ? 'var(--sg-snow)' : 'var(--sg-accent)' }} />
      ))}
      <path d="M155 81 q3.5 -4.5 7 0 M172 81 q3.5 -4.5 7 0 M160 100 Q168 106 177 99" style={line} strokeWidth="2.7" />
      <path d="M166 86 L146 92 L167 94 Z" style={{ fill: 'var(--sg-carrot)' }} />
      <circle cx="153" cy="99" r="4.5" style={{ fill: 'var(--sg-blush)' }} />
      <circle cx="183" cy="95" r="4.5" style={{ fill: 'var(--sg-blush)' }} />
      <path d="M120 126 C 126 132, 131 132, 137 128 M204 132 C 200 140, 192 144, 184 144" style={twig} strokeWidth="4" />
      <path d="M176 146 L170 164 M180 146 L178 165 M184 146 L187 163" style={{ stroke: 'var(--sg-leaf)' }} strokeWidth="2.6" />
      {BOUQUET.map(([x, y, r], index) => (
        <circle key={x} cx={x} cy={y} r={r} style={{ fill: index % 2 ? 'var(--sg-accent)' : 'var(--sg-blush)' }} />
      ))}
    </svg>
  );
}
