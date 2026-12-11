import { useId } from 'react';
import type { WeddingInfo } from '@/domain/invite';
import { Reveal } from '@/components/layout/reveal';
import { SectionTitle } from './ornaments';
import styles from './snowglobe.module.css';

/** The scarf's top edge; its bottom edge is the same curve, 74 lower. */
const WAVE = 'M34 34 C 94 8, 144 10, 190 32 S 300 56, 346 26';
const BAND = `${WAVE} L 346 100 C 300 130, 236 128, 190 106 S 94 82, 34 108 Z`;

/**
 * The couple's colours knitted into one scarf. Hidden until the admin gives
 * the dress code a title. Colours are strict hex (domain/invite.ts).
 */
export function DressCode({ wedding }: { wedding: Pick<WeddingInfo, 'dressCode' | 'dressCodeNote' | 'dressCodeColors'> }) {
  const id = useId();
  const palette = wedding.dressCodeColors;
  if (!wedding.dressCode) return null;
  // Knit the colours through twice or more, so it reads as a scarf and not a flag.
  const repeats = Math.max(2, Math.ceil(8 / Math.max(palette.length, 1)));
  const colours = Array.from({ length: repeats }, () => palette).flat();
  const width = 312 / Math.max(colours.length, 1);

  return (
    <section aria-labelledby="snowglobe-dress" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="snowglobe-dress">What to wear</SectionTitle>
        <Reveal className="text-center">
          {colours.length > 0 && (
            <svg aria-hidden="true" viewBox="0 0 380 142" className={styles.scarf} fill="none">
              <defs>
                <clipPath id={`${id}-band`}>
                  <path d={BAND} />
                </clipPath>
                <pattern id={`${id}-knit`} width="9" height="8" patternUnits="userSpaceOnUse">
                  <path d="M0 0 L4.5 5 L9 0 M0 8 L4.5 13 L9 8 M0 -8 L4.5 -3 L9 -8" style={{ stroke: 'var(--sg-ink)' }} strokeOpacity="0.2" strokeWidth="1.5" />
                  <path d="M0 2 L4.5 7 L9 2" style={{ stroke: 'var(--sg-snow)' }} strokeOpacity="0.26" strokeWidth="1.2" />
                </pattern>
                <linearGradient id={`${id}-fold`} x1="0" y1="0" x2="1" y2="0.15">
                  {[0, 0.24, 0.5, 0.74, 1].map((offset, index) => (
                    <stop key={offset} offset={offset} style={{ stopColor: index % 2 ? 'var(--sg-ink)' : 'var(--sg-snow)', stopOpacity: index % 2 ? 0.34 : 0.1 }} />
                  ))}
                </linearGradient>
              </defs>
              {/* Fringe, in the colour of the stripe it hangs from. */}
              {Array.from({ length: 10 }, (_, index) => (
                <g key={index} strokeWidth="5" strokeLinecap="round">
                  <path d={`M36 ${39 + index * 7} q -14 ${index % 2 ? 4 : -2} -28 ${2 + (index % 3) * 2}`} stroke={colours[0]} />
                  <path d={`M344 ${33 + index * 7} q 14 ${index % 2 ? -3 : 3} 28 ${(index % 3) * 2}`} stroke={colours[colours.length - 1]} />
                </g>
              ))}
              <g clipPath={`url(#${id}-band)`}>
                {colours.map((colour, index) => (
                  <rect key={`${colour}-${index}`} x={34 + index * width} y="0" width={width + 1} height="142" fill={colour} />
                ))}
                <rect x="30" width="320" height="142" fill={`url(#${id}-knit)`} />
                <rect x="30" width="320" height="142" fill={`url(#${id}-fold)`} />
                <path d={WAVE} style={{ stroke: 'var(--sg-snow)' }} strokeOpacity="0.4" strokeWidth="4" />
              </g>
            </svg>
          )}
          <p className="mt-6 font-heading text-[1.6rem] leading-tight font-medium text-balance [overflow-wrap:anywhere]">{wedding.dressCode}</p>
          {wedding.dressCodeNote && <p className="mx-auto mt-3 max-w-[34ch] text-[1.0625rem] leading-[1.75] text-muted-foreground">{wedding.dressCodeNote}</p>}
        </Reveal>
      </div>
    </section>
  );
}
