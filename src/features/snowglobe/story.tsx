'use client';

import { useInView } from 'framer-motion';
import { useRef, type CSSProperties } from 'react';
import { paginateStory } from '@/domain/story-pages';
import { MediaImage } from '@/components/media/media-image';
import { cn } from '@/lib/utils';
import { SectionTitle } from './ornaments';
import styles from './snowglobe.module.css';

interface StoryProps {
  story: string;
  names: [string, string];
  photoUrl: string | null;
}

/**
 * The couple's story as a walk through fresh snow: two lines of footprints
 * set off from opposite sides of the screen, draw closer with every page,
 * and arrive side by side.
 */
export function Story({ story, names, photoUrl }: StoryProps) {
  const pages = paginateStory(story, 300);
  if (pages.length === 0) return null;
  const trails = pages.length + 1;

  return (
    <section aria-labelledby="snowglobe-story" className={styles.snowfield}>
      <svg aria-hidden="true" viewBox="0 0 400 60" preserveAspectRatio="none" className={styles.fieldTop}>
        <path d="M0 38 C 50 12, 120 16, 180 32 S 320 50, 400 14 V 61 H 0 Z" />
      </svg>
      <div className={styles.column}>
        <SectionTitle id="snowglobe-story">Our story</SectionTitle>
        <Trail from={0} to={1 / trails} />
        {pages.map((page, index) => (
          <div key={index}>
            <p className={styles.storyPage}>{page}</p>
            <Trail from={(index + 1) / trails} to={(index + 2) / trails} />
          </div>
        ))}
        {photoUrl && (
          <div className={styles.print}>
            <div className="relative aspect-[4/5] overflow-hidden">
              <MediaImage src={photoUrl} alt={`${names[0]} and ${names[1]}`} fill sizes="(min-width: 30rem) 20rem, 78vw" className="object-cover" />
            </div>
            {/* Written on the photo's white edge, where two long names wouldn't fit. */}
            {names.join('').length <= 18 && (
              <p aria-hidden="true" className={cn(styles.script, 'px-2 pt-3 pb-1 text-[1.9rem]')}>
                {names[0]} &amp; {names[1]}
              </p>
            )}
          </div>
        )}
      </div>
      <svg aria-hidden="true" viewBox="0 0 400 60" preserveAspectRatio="none" className={styles.fieldBottom}>
        <path d="M0 -1 H 400 V 26 C 340 50, 270 46, 200 30 S 60 18, 0 44 Z" />
      </svg>
    </section>
  );
}

const STEPS = 5;

/** One stretch of the walk. `from` and `to` say how much of the gap has closed, 0 to 1. */
function Trail({ from, to }: { from: number; to: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -18% 0px' });
  return (
    <svg ref={ref} aria-hidden="true" viewBox="0 0 320 176" className={styles.trail} data-seen={seen}>
      {Array.from({ length: STEPS * 2 }, (_, index) => {
        const step = Math.floor(index / 2);
        const his = index % 2 === 1;
        const side = his ? 1 : -1;
        const foot = step % 2 ? 1 : -1;
        const progress = from + ((to - from) * step) / (STEPS - 1);
        // From opposite edges of the screen to an arm's length apart.
        const x = 160 + side * (134 - 110 * progress) + foot * 8;
        const y = 18 + step * 33 + (his ? 9 : 0);
        // Toes point down the page, turned in towards the other trail.
        const turn = 180 + side * (1 - progress) * 14 + foot * 7;
        return (
          <g key={index} style={{ '--n': index } as CSSProperties} className={styles.step}>
            <path
              transform={`translate(${x.toFixed(1)} ${y}) rotate(${turn.toFixed(1)}) scale(${his ? 1 : 0.8})`}
              d="M0 -14 C 6 -14, 7.5 -7, 6.5 -1 C 6 3, 4 4, 0 4 C -4 4, -6 3, -6.5 -1 C -7.5 -7, -6 -14, 0 -14 Z M-4.6 7 H 4.6 C 5.4 13, 3.5 15.5, 0 15.5 C -3.5 15.5, -5.4 13, -4.6 7 Z"
            />
          </g>
        );
      })}
    </svg>
  );
}
