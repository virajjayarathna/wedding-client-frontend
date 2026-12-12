'use client';

import { m, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Heart, HeartHandshake } from 'lucide-react';
import { useRef, type CSSProperties } from 'react';
import { paginateStory } from '@/domain/story-pages';
import { cn } from '@/lib/utils';
import { Corners, Divider, InView, Medallion, SectionTitle } from './ornaments';
import styles from './enchanted.module.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
/** "2019 — A chance meeting…", "2019: …", "2019. …" put the year on the medallion. */
const LEADING_YEAR = /^((?:19|20)\d{2})\s*[:.\-–—]\s*/;

interface Chapter {
  mark: string;
  isYear: boolean;
  text: string;
}

function chapters(pages: string[]): Chapter[] {
  return pages.map((page, index) => {
    const match = LEADING_YEAR.exec(page);
    if (match?.[1]) return { mark: match[1], isYear: true, text: page.slice(match[0].length) };
    return { mark: ROMAN[index] ?? String(index + 1), isYear: false, text: page };
  });
}

/**
 * The couple's story: a card for the two of them with the first paragraph,
 * then each further paragraph as a stop on a gold thread that draws itself
 * down the page as the guest scrolls. Medallions pop onto the thread, cards
 * swing in from the right, and the thread ends on "And so, forever begins."
 */
export function Story({ story, names }: { story: string; names: [string, string] }) {
  const pages = paginateStory(story, 320);
  const [opening, ...rest] = pages;
  const stops = chapters(rest);
  const threadRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: threadRef, offset: ['start 80%', 'end 60%'] });
  const spring = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });
  const drawn = useTransform(spring, [0, 1], reduced ? [1, 1] : [0, 1]);

  if (!opening) return null;
  return (
    <section id="story" aria-labelledby="enchanted-story" className={styles.section}>
      <SectionTitle id="enchanted-story" eyebrow="A love story">
        Two Hearts, One Celebration
      </SectionTitle>

      <InView className={cn(styles.card, styles.cardRise, 'mt-10 px-6 pt-9 pb-9 text-center')}>
        <Corners />
        <Medallion className={styles.medallionPop}>
          <HeartHandshake className="size-7" />
        </Medallion>
        <p className={cn(styles.eyebrow, styles.eyebrowRed, 'mt-5')}>The couple</p>
        <p className={cn(styles.cardTitle, 'mt-2 [overflow-wrap:anywhere]')}>
          {names[0]} <span className={styles.amp}>&amp;</span> {names[1]}
        </p>
        <Divider className="mt-4" />
        <p className={cn(styles.prose, styles.muted, 'mt-5')}>{opening}</p>
      </InView>

      <div ref={threadRef} className={styles.trail}>
        {stops.length > 0 && (
          <span aria-hidden="true" className={styles.threadTrack}>
            <m.span className={styles.threadDrawn} style={{ scaleY: drawn }} />
          </span>
        )}
        {stops.length > 0 && (
          <ol className={styles.thread}>
            {stops.map((stop, index) => (
              <InView as="li" key={`${stop.mark}-${index}`} className={styles.stop} style={{ '--i': index } as CSSProperties}>
                <Medallion className={cn(styles.stopMark, styles.medallionPop, !stop.isYear && styles.stopRoman)}>{stop.mark}</Medallion>
                <div className={cn(styles.card, styles.stopCard)}>
                  <Corners />
                  <p className={cn(styles.prose, styles.muted)}>
                    {stop.isYear && <span className="sr-only">{stop.mark}: </span>}
                    {stop.text}
                  </p>
                </div>
              </InView>
            ))}
          </ol>
        )}
        <InView className={styles.forever}>
          <Medallion className={cn(styles.foreverMark, styles.medallionPop)}>
            <Heart className="size-5" />
          </Medallion>
          <p className={styles.foreverText}>And so, forever begins.</p>
        </InView>
      </div>
    </section>
  );
}
