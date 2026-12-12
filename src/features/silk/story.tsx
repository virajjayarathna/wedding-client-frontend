'use client';

import { m, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useRef, type CSSProperties } from 'react';
import { MediaImage } from '@/components/media/media-image';
import type { WeddingInfo } from '@/domain/invite';
import { paginateStory } from '@/domain/story-pages';
import { useNow } from '@/hooks/use-now';
import { countdownState, type CountdownParts } from '@/lib/countdown';
import { formatLongDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { InView, SectionTitle, useSeen } from './ornaments';
import styles from './silk.module.css';

const UNITS: ReadonlyArray<{ key: keyof CountdownParts; label: string }> = [
  { key: 'days', label: 'Days' },
  { key: 'hours', label: 'Hours' },
  { key: 'minutes', label: 'Minutes' },
  { key: 'seconds', label: 'Seconds' },
];

/**
 * "We're getting married": a strip of torn sage paper laid across the silk,
 * with the countdown on it. The strip settles in at a slight angle, the
 * numbers rise one after another, and each digit rolls in when it changes.
 */
export function Countdown({ wedding }: { wedding: WeddingInfo }) {
  const now = useNow();
  const ref = useSeen<HTMLDivElement>();
  const state = now === null ? null : countdownState(wedding.weddingDate, now);
  if (state?.phase === 'past') return null;
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';

  return (
    <section id="countdown" aria-labelledby="silk-countdown" className={styles.bandSection}>
      <div ref={ref} className={styles.band}>
        <span aria-hidden="true" className={styles.bandPaper} />
        <p className={styles.bandScript}>{state?.phase === 'today' ? 'Today is the day' : 'We’re getting'}</p>
        <h2 id="silk-countdown" className={styles.bandCaps}>
          {isHomeComing ? 'Welcomed home' : 'Married'}
        </h2>
        {state?.phase !== 'today' && (
          <ul className={styles.clock}>
            {UNITS.map(({ key, label }, index) => {
              const value = state?.phase === 'upcoming' ? state.parts[key] : null;
              const text = value === null ? '––' : String(value).padStart(2, '0');
              return (
                <li key={key} style={{ '--i': index } as CSSProperties} aria-hidden={key === 'seconds' ? true : undefined}>
                  <span className={styles.clockValue}>
                    {Array.from(text).map((digit, place) => (
                      <span key={`${place}-${digit}`} className={styles.digit}>
                        {digit}
                      </span>
                    ))}
                  </span>
                  <span className={styles.clockLabel}>{label}</span>
                </li>
              );
            })}
          </ul>
        )}
        <p className="sr-only">Counting down to {formatLongDate(wedding.weddingDate)}</p>
      </div>
    </section>
  );
}

/** "2019 — We Met: A chance introduction…" → year, title, text. Every part is optional but the text. */
const LEADING_YEAR = /^((?:19|20)\d{2})\s*[:.\-–—]\s*/;
const LEADING_TITLE = /^([^.:!?\n]{2,32})\s*[:–—]\s+/;

interface Moment {
  year: string | null;
  title: string | null;
  text: string;
}

function moments(pages: string[]): Moment[] {
  return pages.map((page) => {
    const yearMatch = LEADING_YEAR.exec(page);
    const year = yearMatch?.[1] ?? null;
    let rest = yearMatch ? page.slice(yearMatch[0].length) : page;
    const titleMatch = year ? LEADING_TITLE.exec(rest) : null;
    const title = titleMatch?.[1]?.trim() ?? null;
    if (titleMatch) rest = rest.slice(titleMatch[0].length);
    return { year, title, text: rest };
  });
}

/**
 * "how it began / OUR Story": the opening paragraph, a photo of the couple in
 * an arch that opens upwards and slowly zooms with the scroll, then each
 * further paragraph as a moment on a thin sage line that draws itself down.
 * A paragraph that starts with a year puts it in the margin, and a short
 * phrase after it ("2019 — We Met: …") becomes the moment's title.
 */
export function Story({ wedding }: { wedding: WeddingInfo }) {
  const pages = paginateStory(wedding.loveStory ?? '', 340);
  const [opening, ...rest] = pages;
  const list = moments(rest);
  const photo = wedding.heroPhotoUrl ?? wedding.coverPhotoUrl ?? wedding.galleryUrls[0] ?? null;

  const photoRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress: photoProgress } = useScroll({ target: photoRef, offset: ['start end', 'end start'] });
  const photoScale = useTransform(photoProgress, [0, 1], reduced ? [1, 1] : [1.18, 1]);
  const photoY = useTransform(photoProgress, [0, 1], reduced ? [0, 0] : [-24, 24]);
  const { scrollYProgress: lineProgress } = useScroll({ target: lineRef, offset: ['start 85%', 'end 55%'] });
  const lineSpring = useSpring(lineProgress, { stiffness: 120, damping: 26, restDelta: 0.001 });
  const drawn = useTransform(lineSpring, [0, 1], reduced ? [1, 1] : [0, 1]);

  if (!opening) return null;
  return (
    <section id="story" aria-labelledby="silk-story" className={styles.section}>
      <SectionTitle id="silk-story" eyebrow="How it began" lead="Our" script="Story" />
      <InView as="p" className={cn(styles.lede, styles.rise, 'mt-5')}>
        {opening}
      </InView>

      {photo && (
        <InView className={styles.storyArch}>
          <div ref={photoRef} className={styles.storyArchInner}>
            <m.div className={styles.storyPhoto} style={{ scale: photoScale, y: photoY }}>
              <MediaImage src={photo} alt="" fill sizes="(min-width: 30rem) 26rem, 88vw" className="object-cover" />
            </m.div>
          </div>
        </InView>
      )}

      {list.length > 0 && (
        <div ref={lineRef} className={styles.moments}>
          <span aria-hidden="true" className={styles.momentsTrack}>
            <m.span className={styles.momentsDrawn} style={{ scaleY: drawn }} />
          </span>
          <ol className="grid gap-9">
          {list.map((moment, index) => (
            <InView as="li" key={index} className={styles.moment} style={{ '--i': index } as CSSProperties}>
              <span aria-hidden="true" className={styles.momentDot} />
              {moment.year && <span className={styles.momentYear}>{moment.year}</span>}
              <div className={cn(styles.momentBody, !moment.year && styles.momentBodyFull)}>
                {moment.title && <h3 className={styles.momentTitle}>{moment.title}</h3>}
                <p className={styles.momentText}>{moment.text}</p>
              </div>
            </InView>
          ))}
          </ol>
        </div>
      )}
    </section>
  );
}
