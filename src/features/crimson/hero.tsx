'use client';

import { AnimatePresence, m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useId, useRef, type CSSProperties } from 'react';
import type { WeddingInfo } from '@/domain/invite';
import { coupleNames, parentsLine } from '@/domain/invite-model';
import { MediaImage } from '@/components/media/media-image';
import { useNow } from '@/hooks/use-now';
import { countdownState, type CountdownParts } from '@/lib/countdown';
import { formatLongDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Rise, SplitText, useOpened } from './fx';
import { Crest } from './ornaments';
import styles from './crimson.module.css';

/**
 * The opening frame: families and both names (letters rising in once the seal
 * breaks), an animated terrace at golden hour — or the couple's own photo —
 * drifting on scroll, and a glass countdown whose digits roll over.
 */
export function CrimsonHero({ wedding }: { wedding: WeddingInfo }) {
  const opened = useOpened();
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const [first, second] = coupleNames(wedding);
  const [firstFather, secondFather] = isHomeComing ? [wedding.groomFatherName, wedding.brideFatherName] : [wedding.brideFatherName, wedding.groomFatherName];
  const [firstRole, secondRole] = isHomeComing ? ['Son of', 'Daughter of'] : ['Daughter of', 'Son of'];
  const photo = wedding.coverPhotoUrl ?? wedding.heroPhotoUrl;

  const sceneRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sceneRef, offset: ['start end', 'end start'] });
  const drift = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : -18, reduced ? 0 : 26]);

  return (
    <section aria-labelledby="crimson-names" className={styles.heroFrame}>
      <div className={cn(styles.column, 'relative text-center')}>
        <Crest className={styles.crest} play={opened} />
        <Rise onOpen delay={0.5} y={10}>
          <p className={styles.caps}>Together with our families</p>
        </Rise>
        <h1 id="crimson-names" className="mt-4">
          <Person name={first} role={firstRole} father={firstFather} delay={0.8} />
          <Rise onOpen delay={1.5} scale={0.2} y={0} as="span" className="my-1 block">
            <span className={cn(styles.script, styles.crimson, 'block text-[2.4rem]')}>&amp;</span>
          </Rise>
          <Person name={second} role={secondRole} father={secondFather} delay={1.7} />
        </h1>
        <Rise onOpen delay={2.4} y={10}>
          <p className={cn(styles.caps, 'mx-auto mt-6 max-w-[22ch] leading-loose')}>
            {isHomeComing ? 'Joyfully invite you to our homecoming' : 'Joyfully invite you to our wedding'}
          </p>
        </Rise>
      </div>

      <m.div
        ref={sceneRef}
        className={styles.scene}
        initial={reduced ? false : { opacity: 0 }}
        animate={opened || reduced ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 1.6, delay: 1.1 }}
      >
        <m.div className={styles.sceneLayer} style={{ y: drift }}>
          {photo ? (
            <div className={styles.scenePhoto}>
              <MediaImage src={photo} alt={`${first} and ${second}`} fill preload fetchPriority="high" sizes="(min-width: 640px) 34rem, 100vw" className="object-cover" />
            </div>
          ) : (
            <TerraceScene className="size-full" />
          )}
          {photo && <StringLights />}
        </m.div>
      </m.div>

      <div className={cn(styles.column, 'relative -mt-10')}>
        <Countdown weddingDate={wedding.weddingDate} />
      </div>
    </section>
  );
}

function Person({ name, role, father, delay }: { name: string; role: string; father: string | null; delay: number }) {
  return (
    <span className="block">
      <span className={cn(styles.display, 'block text-[clamp(2rem,10vw,2.8rem)] tracking-[0.08em] [overflow-wrap:anywhere]')}>
        <SplitText text={name} onOpen delay={delay} stagger={0.06} />
      </span>
      {father && (
        <Rise onOpen delay={delay + 0.7} y={8} as="span" className="block">
          <span className={cn(styles.eyebrow, 'mt-1 block text-[0.62rem]')}>{role}</span>
          <span className={cn(styles.serifItalic, 'mt-0.5 block text-[1.05rem] text-muted-foreground')}>{parentsLine(father)}</span>
        </Rise>
      )}
    </span>
  );
}

const UNITS: ReadonlyArray<{ key: keyof CountdownParts; label: string }> = [
  { key: 'days', label: 'Days' },
  { key: 'hours', label: 'Hours' },
  { key: 'minutes', label: 'Minutes' },
  { key: 'seconds', label: 'Seconds' },
];

function Countdown({ weddingDate }: { weddingDate: string }) {
  const now = useNow();
  const state = now === null ? null : countdownState(weddingDate, now);
  if (state?.phase === 'past') return null;
  if (state?.phase === 'today') {
    return (
      <Rise onOpen delay={2.6}>
        <p className={cn(styles.glassTile, styles.display, 'rounded-2xl py-6 text-center text-lg')}>Today is the day</p>
      </Rise>
    );
  }

  return (
    <dl className="grid grid-cols-4 gap-2" aria-label={`Counting down to ${formatLongDate(weddingDate)}`}>
      {UNITS.map(({ key, label }, index) => {
        const value = state?.phase === 'upcoming' ? state.parts[key] : null;
        return (
          <Rise key={key} onOpen delay={2.5 + index * 0.12} y={36} className={cn(styles.glassTile, 'relative flex flex-col-reverse items-center rounded-2xl px-1 py-4')}>
            {key === 'seconds' && <span aria-hidden="true" className={styles.tick} />}
            <dt className={cn(styles.caps, 'text-[0.52rem] tracking-[0.1em]')}>{label}</dt>
            <dd className="flex flex-col items-center" aria-hidden={key === 'seconds' ? true : undefined}>
              <Digits value={value === null ? '––' : String(value).padStart(2, '0')} />
              <span aria-hidden="true" className="mt-2 mb-1.5 h-px w-6 bg-ornament/60" />
            </dd>
          </Rise>
        );
      })}
    </dl>
  );
}

/** Two-digit readout; a digit that changes slides up out of the way for its successor. */
function Digits({ value }: { value: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={cn(styles.display, 'flex min-w-[2.6ch] justify-center text-[1.7rem] leading-none tabular-nums')}>
      {Array.from(value).map((char, index) => (
        <span key={index} className={cn(styles.digit, 'w-[1.3ch]')}>
          {reduced ? (
            <span className={styles.digitValue}>{char}</span>
          ) : (
            <AnimatePresence mode="popLayout" initial={false}>
              <m.span
                key={char}
                className={styles.digitValue}
                initial={{ y: '90%', opacity: 0, filter: 'blur(2px)' }}
                animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                exit={{ y: '-90%', opacity: 0, filter: 'blur(2px)' }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                {char}
              </m.span>
            </AnimatePresence>
          )}
        </span>
      ))}
    </span>
  );
}

/** "Counting down to our · HOMECOMING · Dear …, you are warmly invited". */
export function CrimsonGreeting({ guestName, isHomeComing }: { guestName: string; isHomeComing: boolean }) {
  return (
    <div className={cn(styles.column, 'pt-16 text-center')}>
      <Rise y={12}>
        <p className={cn(styles.script, 'text-[2.2rem]')}>Counting down to our</p>
      </Rise>
      <h2 className={cn(styles.display, styles.crimson, styles.gleam, 'mt-1 text-[clamp(1.8rem,8vw,2.3rem)] tracking-[0.22em]')}>
        <SplitText text={isHomeComing ? 'Homecoming' : 'Wedding Day'} stagger={0.07} />
      </h2>
      <Rise delay={0.2}>
        <p className={cn(styles.serifItalic, 'mt-8 text-[1.65rem] leading-snug text-balance [overflow-wrap:anywhere]')}>Dear {guestName},</p>
      </Rise>
      <Rise delay={0.35}>
        <p className={cn(styles.caps, 'mx-auto mt-3 max-w-[24ch] leading-loose')}>You are warmly invited to celebrate with us</p>
      </Rise>
    </div>
  );
}

/** Light bulbs strung across a photo (the illustrated scene has its own). */
function StringLights() {
  return (
    <svg viewBox="0 0 390 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-[6%] h-[34%] w-full" aria-hidden="true">
      <Bulbs />
    </svg>
  );
}

const BULBS = Array.from({ length: 12 }, (_, index) => {
  const t = (index + 0.5) / 12;
  const x = 2 * (1 - t) * t * 195 + t * t * 390;
  const y = (1 - t) * (1 - t) * 40 + 2 * (1 - t) * t * 100 + t * t * 52;
  return { x: Math.round(x * 10) / 10, y: Math.round((y + 4) * 10) / 10, i: index };
});

function Bulbs() {
  return (
    <g>
      <path d="M0 40 Q 195 100 390 52" fill="none" style={{ stroke: 'var(--cr-gold)' }} strokeWidth="0.8" opacity="0.8" />
      {BULBS.map((bulb) => (
        <g key={bulb.i} className={styles.twinkle} style={{ '--i': bulb.i } as CSSProperties}>
          <circle cx={bulb.x} cy={bulb.y} r="7" style={{ fill: 'var(--cr-gold)' }} opacity="0.22" />
          <circle cx={bulb.x} cy={bulb.y} r="2.6" style={{ fill: 'color-mix(in srgb, var(--ornament) 35%, white)' }} />
        </g>
      ))}
    </g>
  );
}

const FRONDS = [-72, -42, -14, 14, 42, 72, 100];

function Palm({ x, y, scale, alt }: { x: number; y: number; scale: number; alt?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className={styles.sway} data-b={alt}>
        <path d="M0 0 C 2 -22, -3 -46, 2 -70" fill="none" style={{ stroke: 'color-mix(in srgb, var(--cr-leaf-deep) 55%, var(--cr-roof))' }} strokeWidth="3.4" strokeLinecap="round" />
        <g transform="translate(2 -70)">
          {FRONDS.map((deg) => (
            <path
              key={deg}
              d="M0 0 C 10 -12, 26 -12, 38 2 C 26 -3, 12 -2, 0 0 Z"
              transform={`rotate(${deg})`}
              style={{ fill: 'var(--cr-leaf)' }}
              stroke="var(--cr-leaf-deep)"
              strokeWidth="0.5"
            />
          ))}
        </g>
      </g>
    </g>
  );
}

function Rose({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} style={{ fill: 'var(--seal)' }} />
      <circle r={r * 0.72} style={{ fill: 'var(--seal-light)' }} opacity="0.55" />
      <path
        d={`M${-r * 0.6} ${-r * 0.1} C ${-r * 0.5} ${-r * 0.7}, ${r * 0.5} ${-r * 0.8}, ${r * 0.6} ${-r * 0.1} C ${r * 0.6} ${r * 0.5}, 0 ${r * 0.7}, ${-r * 0.3} ${r * 0.3}`}
        fill="none"
        style={{ stroke: 'var(--seal-dark)' }}
        strokeWidth="0.9"
        opacity="0.7"
      />
    </g>
  );
}

/**
 * The hero's painted terrace at golden hour: sea, palms, a pillared house,
 * fairy lights and a table of roses. Everything that can move does — palms
 * sway, bulbs twinkle, candles flicker, the sea shimmers, birds cross.
 */
function TerraceScene({ className }: { className?: string }) {
  const id = useId();
  const sky = `${id}-sky`;
  const sun = `${id}-sun`;
  const cloth = `${id}-cloth`;
  return (
    <svg viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--cr-sky-top)' }} />
          <stop offset="1" style={{ stopColor: 'var(--cr-sky-low)' }} />
        </linearGradient>
        <radialGradient id={sun} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style={{ stopColor: 'var(--cr-gold)' }} stopOpacity="0.55" />
          <stop offset="1" style={{ stopColor: 'var(--cr-gold)' }} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={cloth} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--card)' }} />
          <stop offset="1" style={{ stopColor: 'color-mix(in srgb, var(--cr-paper) 80%, var(--primary-light))' }} />
        </linearGradient>
      </defs>

      <rect width="390" height="300" fill={`url(#${sky})`} />
      <circle cx="150" cy="148" r="110" fill={`url(#${sun})`} className={styles.glow} />

      {/* Birds */}
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d="M0 0 q 4 -4 8 0 q 4 -4 8 0"
          fill="none"
          style={{ stroke: 'var(--cr-leaf-deep)', '--i': i } as CSSProperties}
          strokeWidth="1.1"
          strokeLinecap="round"
          className={styles.bird}
          transform={`translate(0 ${70 + i * 14})`}
        />
      ))}

      {/* Sea */}
      <rect y="168" width="390" height="52" style={{ fill: 'var(--cr-sea)' }} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={30 + i * 70} y={178 + (i % 2) * 14} width={46 - i * 4} height="1.6" rx="0.8" fill="white" className={styles.ripple} style={{ '--i': i } as CSSProperties} />
      ))}
      <path d="M0 170 L390 168" style={{ stroke: 'var(--cr-gold)' }} strokeWidth="0.8" opacity="0.6" />

      {/* Far palms */}
      <Palm x={70} y={190} scale={0.62} alt />
      <Palm x={96} y={194} scale={0.5} />

      {/* House */}
      <g>
        <polygon points="238,128 296,100 390,100 390,128" style={{ fill: 'var(--cr-roof)' }} />
        <rect x="244" y="128" width="146" height="92" style={{ fill: 'color-mix(in srgb, var(--cr-paper) 85%, white)' }} />
        <rect x="244" y="128" width="146" height="5" style={{ fill: 'var(--cr-roof)' }} opacity="0.5" />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <path d={`M${256 + i * 44} 220 V 160 a 14 14 0 0 1 28 0 V 220 Z`} style={{ fill: 'color-mix(in srgb, var(--cr-gold) 55%, var(--cr-sky-low))' }} className={styles.glow} />
            <path d={`M${256 + i * 44} 220 V 160 a 14 14 0 0 1 28 0 V 220`} fill="none" style={{ stroke: 'var(--cr-gold)' }} strokeWidth="1.4" />
          </g>
        ))}
        {[246, 292, 336, 384].map((x) => (
          <rect key={x} x={x - 2} y="134" width="4" height="86" style={{ fill: 'var(--card)' }} opacity="0.85" />
        ))}
      </g>

      {/* Balustrade */}
      <g style={{ fill: 'var(--card)' }}>
        <rect x="0" y="206" width="244" height="5" opacity="0.95" />
        {Array.from({ length: 22 }, (_, i) => (
          <rect key={i} x={4 + i * 11} y="211" width="3.2" height="22" rx="1.4" opacity="0.9" />
        ))}
        <rect x="0" y="232" width="244" height="5" opacity="0.95" />
      </g>

      {/* Near palms */}
      <Palm x={22} y={232} scale={0.95} />
      <Palm x={362} y={238} scale={1.05} alt />

      {/* String lights */}
      <Bulbs />

      {/* Table of roses */}
      <path d="M0 252 Q 195 242 390 252 V 300 H 0 Z" fill={`url(#${cloth})`} />
      <path d="M0 252 Q 195 242 390 252" fill="none" style={{ stroke: 'var(--cr-gold)' }} strokeWidth="1" opacity="0.7" />
      <g style={{ fill: 'var(--cr-leaf)' }} opacity="0.9">
        <ellipse cx="150" cy="248" rx="22" ry="7" transform="rotate(-14 150 248)" />
        <ellipse cx="240" cy="248" rx="22" ry="7" transform="rotate(14 240 248)" />
        <ellipse cx="195" cy="238" rx="9" ry="16" />
      </g>
      <Rose x={170} y={244} r={13} />
      <Rose x={212} y={242} r={15} />
      <Rose x={192} y={230} r={12} />
      <Rose x={146} y={254} r={9} />
      <Rose x={240} y={254} r={10} />
      {/* Candles */}
      {[88, 302].map((x, i) => (
        <g key={x}>
          <rect x={x - 3} y="226" width="6" height="26" rx="1.5" style={{ fill: 'var(--card)' }} />
          <ellipse cx={x} cy="220" rx="3" ry="6" style={{ fill: 'var(--cr-gold)' }} className={styles.flame} />
          <ellipse cx={x} cy="221" rx="1.3" ry="3" fill="white" className={styles.flame} style={{ animationDelay: `${i * 0.4}s` }} />
          <circle cx={x} cy="220" r="14" style={{ fill: 'var(--cr-gold)' }} opacity="0.18" className={styles.glow} />
        </g>
      ))}
      {/* Petals on the cloth */}
      {[[120, 270, -20], [260, 276, 25], [196, 282, 70], [60, 280, 15], [330, 272, -35]].map(([x, y, deg]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="4" ry="2.2" transform={`rotate(${deg} ${x} ${y})`} style={{ fill: 'var(--seal-light)' }} opacity="0.7" />
      ))}
    </svg>
  );
}
