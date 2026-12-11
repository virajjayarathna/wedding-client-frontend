'use client';

import { m, useReducedMotion } from 'framer-motion';
import { useId, useState } from 'react';
import type { WeddingInfo } from '@/domain/invite';
import { cn } from '@/lib/utils';
import { haptic, Rise, SplitText } from './fx';
import { SectionTitle } from './ornaments';
import styles from './crimson.module.css';

/**
 * "What to wear": a garment rack whose saree and jacket sway on their
 * hangers, the couple's dress code, an optional note and up to eight colour
 * swatches that pop in one by one — and ping when tapped. Hidden until the
 * admin gives it a title. Swatch colours are strict hex (domain/invite.ts).
 */
export function DressCode({ wedding }: { wedding: Pick<WeddingInfo, 'dressCode' | 'dressCodeNote' | 'dressCodeColors'> }) {
  const reduced = useReducedMotion();
  const [pinged, setPinged] = useState<number | null>(null);
  if (!wedding.dressCode) return null;
  const colours = wedding.dressCodeColors;

  return (
    <section aria-labelledby="crimson-dress" className={styles.section}>
      <div className={cn(styles.column, 'text-center')}>
        <SectionTitle id="crimson-dress" eyebrow="What to wear" lead="Dress" accent="Code" />
        <Rise scale={0.9}>
          <AttireRack className="mx-auto w-[min(62vw,14rem)]" />
        </Rise>
        <Rise delay={0.15}>
          <p className={cn(styles.display, 'mt-8 text-[1.2rem] tracking-[0.1em] text-balance [overflow-wrap:anywhere]')}>
            <SplitText text={wedding.dressCode} stagger={0.03} />
          </p>
          <span aria-hidden="true" className="mx-auto mt-3 block h-px w-10 bg-ornament/60" />
          {wedding.dressCodeNote && <p className={cn(styles.serif, 'mx-auto mt-4 max-w-[30ch] text-[1.1rem] leading-relaxed text-muted-foreground')}>{wedding.dressCodeNote}</p>}
        </Rise>
        {colours.length > 0 && (
          <ul aria-hidden="true" className="mt-7 flex flex-wrap justify-center gap-3">
            {colours.map((colour, index) => (
              <m.li
                key={`${colour}-${index}`}
                initial={reduced ? false : { scale: 0, y: 14 }}
                whileInView={{ scale: 1, y: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ type: 'spring', stiffness: 260, damping: 13, delay: 0.25 + index * 0.08 }}
              >
                <button
                  type="button"
                  tabIndex={-1}
                  className={styles.swatch}
                  style={{ backgroundColor: colour }}
                  data-ping={pinged === index}
                  onClick={() => {
                    haptic(8);
                    setPinged(null);
                    requestAnimationFrame(() => setPinged(index));
                  }}
                />
              </m.li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** Gold rail with a draped crimson saree and a navy jacket — both gently swinging on their hangers. */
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
          <stop offset="0" style={{ stopColor: 'var(--seal-dark)' }} />
          <stop offset="0.5" style={{ stopColor: 'var(--seal)' }} />
          <stop offset="1" style={{ stopColor: 'var(--seal-light)' }} />
        </linearGradient>
      </defs>

      <g stroke={`url(#${id}-gold)`} strokeWidth="3">
        <path d="M30 196 V22 M190 196 V22 M24 22 H196" />
        <path d="M14 200 H46 M174 200 H206" />
      </g>
      <circle cx="30" cy="22" r="4" fill={`url(#${id}-gold)`} />
      <circle cx="190" cy="22" r="4" fill={`url(#${id}-gold)`} />

      {/* Saree — hangs from (78, 22) */}
      <g className={styles.garment} style={{ transformOrigin: '78px 22px' }}>
        <g stroke={`url(#${id}-gold)`} strokeWidth="1.4">
          <path d="M78 22 C 78 16, 84 14, 84 20 M66 34 L78 26 L90 34" />
          <path d="M64 36 C 56 60, 52 100, 50 172 L 108 172 C 104 120, 98 70, 92 36 Z" fill={`url(#${id}-silk)`} />
          <path d="M92 36 C 86 70, 70 120, 58 172" />
          <path d="M51 162 L107 162 M50 168 L108 168" strokeWidth="2.2" />
        </g>
      </g>

      {/* Jacket — hangs from (146, 22) */}
      <g className={styles.garment} data-b="true" style={{ transformOrigin: '146px 22px' }}>
        <g strokeWidth="1.4" style={{ stroke: 'var(--cr-ink)' }}>
          <path d="M146 22 C 146 16, 152 14, 152 20 M132 34 L146 26 L160 34" stroke={`url(#${id}-gold)`} />
          <path
            d="M130 36 L 116 64 L 124 70 L 130 58 L 130 150 L 162 150 L 162 58 L 168 70 L 176 64 L 162 36 L 152 36 L 146 46 L 140 36 Z"
            style={{ fill: 'color-mix(in srgb, var(--foreground) 55%, var(--primary-light))' }}
            strokeOpacity="0.5"
          />
          <path d="M146 46 V 150" strokeOpacity="0.5" />
          <path d="M140 36 L 146 58 L 152 36" style={{ fill: 'var(--card)' }} strokeOpacity="0.4" />
          <circle cx="146" cy="70" r="1.3" style={{ fill: 'var(--ornament)' }} stroke="none" />
          <circle cx="146" cy="82" r="1.3" style={{ fill: 'var(--ornament)' }} stroke="none" />
        </g>
      </g>

      {/* Blooms at the foot */}
      <g style={{ fill: 'var(--cr-leaf)' }} opacity="0.85">
        <ellipse cx="100" cy="192" rx="8" ry="3" transform="rotate(-20 100 192)" />
        <ellipse cx="142" cy="191" rx="8" ry="3" transform="rotate(20 142 191)" />
      </g>
      <g style={{ fill: 'color-mix(in srgb, var(--seal) 25%, var(--card))' }}>
        <circle cx="120" cy="190" r="5" />
        <circle cx="131" cy="194" r="3.6" />
        <circle cx="110" cy="195" r="3.6" />
      </g>
    </svg>
  );
}
