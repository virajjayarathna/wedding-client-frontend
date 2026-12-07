import { useId } from 'react';
import type { WeddingInfo } from '@/domain/invite';
import { Reveal } from '@/components/layout/reveal';
import { cn } from '@/lib/utils';
import { SectionTitle } from './ornaments';
import styles from './heirloom.module.css';

/**
 * "What to wear": a garment-rack illustration, the couple's dress code, an
 * optional note and up to eight colour swatches. Hidden until the admin
 * gives it a title. Swatch colours are strict hex (domain/invite.ts).
 */
export function DressCode({ wedding }: { wedding: Pick<WeddingInfo, 'dressCode' | 'dressCodeNote' | 'dressCodeColors'> }) {
  if (!wedding.dressCode) return null;
  const colours = wedding.dressCodeColors;

  return (
    <section aria-labelledby="heirloom-dress" className={styles.section}>
      <div className={cn(styles.column, 'text-center')}>
        <SectionTitle id="heirloom-dress" eyebrow="What to wear" lead="Dress" accent="Code" />
        <Reveal>
          <AttireRack className="mx-auto w-[min(62vw,14rem)]" />
          <p className={cn(styles.display, 'mt-8 text-[1.2rem] tracking-[0.1em] text-balance [overflow-wrap:anywhere]')}>{wedding.dressCode}</p>
          <span aria-hidden="true" className="mx-auto mt-3 block h-px w-10 bg-ornament/60" />
          {wedding.dressCodeNote && (
            <p className={cn(styles.serif, 'mx-auto mt-4 max-w-[30ch] text-[1.1rem] leading-relaxed text-muted-foreground')}>{wedding.dressCodeNote}</p>
          )}
          {colours.length > 0 && (
            <ul aria-hidden="true" className="mt-7 flex flex-wrap justify-center gap-3">
              {colours.map((colour, index) => (
                <li
                  key={`${colour}-${index}`}
                  className="size-11 rounded-full border border-ornament/40 shadow-soft"
                  style={{ backgroundColor: colour }}
                />
              ))}
            </ul>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/** Gold rail with a draped saree and a kurta on hangers — line art in theme colours. */
function AttireRack({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 220 210" className={className} aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--primary-light)' }} />
          <stop offset="0.5" style={{ stopColor: 'var(--ornament)' }} />
          <stop offset="1" style={{ stopColor: 'var(--primary-deep)' }} />
        </linearGradient>
        <linearGradient id={`${id}-silk`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--card)' }} />
          <stop offset="0.55" style={{ stopColor: 'var(--primary-light)' }} />
          <stop offset="1" style={{ stopColor: 'var(--card)' }} />
        </linearGradient>
      </defs>

      {/* Rack */}
      <g stroke={`url(#${id}-gold)`} strokeWidth="3">
        <path d="M30 196 V22 M190 196 V22 M24 22 H196" />
        <path d="M14 200 H46 M174 200 H206" />
      </g>
      <circle cx="30" cy="22" r="4" fill={`url(#${id}-gold)`} />
      <circle cx="190" cy="22" r="4" fill={`url(#${id}-gold)`} />

      {/* Saree */}
      <g stroke={`url(#${id}-gold)`} strokeWidth="1.4">
        <path d="M78 22 C 78 16, 84 14, 84 20 M66 34 L78 26 L90 34" />
        <path d="M64 36 C 56 60, 52 100, 50 172 L 108 172 C 104 120, 98 70, 92 36 Z" fill={`url(#${id}-silk)`} />
        <path d="M92 36 C 86 70, 70 120, 58 172" />
        <path d="M51 162 L107 162 M50 168 L108 168" strokeWidth="2" />
      </g>

      {/* Kurta */}
      <g stroke={`url(#${id}-gold)`} strokeWidth="1.4">
        <path d="M146 22 C 146 16, 152 14, 152 20 M132 34 L146 26 L160 34" />
        <path d="M130 36 L 116 64 L 124 70 L 130 58 L 130 150 L 162 150 L 162 58 L 168 70 L 176 64 L 162 36 L 152 36 L 146 46 L 140 36 Z" style={{ fill: 'var(--card)' }} />
        <path d="M146 46 V 84" />
        <circle cx="146" cy="56" r="1.2" fill={`url(#${id}-gold)`} />
        <circle cx="146" cy="66" r="1.2" fill={`url(#${id}-gold)`} />
        <circle cx="146" cy="76" r="1.2" fill={`url(#${id}-gold)`} />
      </g>

      {/* Blooms at the foot */}
      <g fill={`url(#${id}-gold)`} opacity="0.75">
        <circle cx="120" cy="190" r="4" />
        <circle cx="130" cy="194" r="3" />
        <circle cx="111" cy="195" r="3" />
      </g>
      <g style={{ fill: 'color-mix(in srgb, var(--primary-deep) 45%, var(--primary-light))' }} opacity="0.7">
        <ellipse cx="100" cy="192" rx="7" ry="3" transform="rotate(-20 100 192)" />
        <ellipse cx="140" cy="191" rx="7" ry="3" transform="rotate(20 140 191)" />
      </g>
    </svg>
  );
}
