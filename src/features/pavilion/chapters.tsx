'use client';

import { useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { paginateStory } from '@/domain/story-pages';
import { MediaImage } from '@/components/media/media-image';
import { Reveal } from '@/components/layout/reveal';
import { cn } from '@/lib/utils';
import { SectionTitle } from './ornaments';
import styles from './pavilion.module.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

interface ChaptersProps {
  story: string;
  names: [string, string];
  photoUrl: string | null;
}

/**
 * The couple's story as numbered chapters on cards that swipe sideways
 * (CSS scroll-snap — native momentum, no gesture code). Arrow buttons and
 * dots mirror the scroll position for guests who don't swipe; every card is
 * in the DOM, so screen readers simply read the list.
 */
export function Chapters({ story, names, photoUrl }: ChaptersProps) {
  const reduced = useReducedMotion();
  const chapters = paginateStory(story, 320);
  const trackRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [edges, setEdges] = useState({ atStart: true, atEnd: chapters.length <= 1 });

  // Active card = the one nearest the track's centre; the arrows follow the
  // real scroll edges, so a wide screen showing every card disables both.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const centre = track.scrollLeft + track.clientWidth / 2;
      let nearest = 0;
      let best = Number.POSITIVE_INFINITY;
      Array.from(track.children).forEach((child, index) => {
        if (!(child instanceof HTMLElement)) return;
        const distance = Math.abs(child.offsetLeft + child.offsetWidth / 2 - centre);
        if (distance < best) {
          best = distance;
          nearest = index;
        }
      });
      const max = track.scrollWidth - track.clientWidth;
      setActive(nearest);
      setEdges({ atStart: track.scrollLeft <= 2, atEnd: track.scrollLeft >= max - 2 });
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    track.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      track.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.cancelAnimationFrame(frame);
    };
  }, [chapters.length]);

  const go = (index: number) => {
    const item = trackRef.current?.children.item(index);
    if (item instanceof HTMLElement) item.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
  };

  if (chapters.length === 0) return null;

  return (
    <section aria-labelledby="pavilion-story" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="pavilion-story" eyebrow="How it began" lead="Our" accent="Story" />
        {photoUrl && (
          <Reveal className={cn(styles.portrait, 'mb-8')}>
            <div className={styles.portraitInner}>
              <MediaImage src={photoUrl} alt={`${names[0]} and ${names[1]}`} fill sizes="10rem" className="object-cover" />
            </div>
          </Reveal>
        )}
      </div>

      <ol ref={trackRef} className={styles.track} aria-label="Our story, chapter by chapter">
        {chapters.map((text, index) => (
          <li key={index} data-index={index} className={cn(styles.sheet, styles.chapter)} aria-label={`Chapter ${index + 1} of ${chapters.length}`}>
            <p className={cn(styles.eyebrow, 'text-center')}>Chapter {ROMAN[index] ?? index + 1}</p>
            <p className={cn(styles.dropCap, 'mt-5 text-[1.18rem] leading-[1.65] text-foreground')}>{text}</p>
          </li>
        ))}
      </ol>

      {chapters.length > 1 && !(edges.atStart && edges.atEnd) && (
        <div className="flex items-center justify-center gap-5">
          <button type="button" onClick={() => go(active - 1)} disabled={edges.atStart} aria-label="Previous chapter" className={styles.roundButton}>
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <div aria-hidden="true" className="flex items-center gap-1.5">
            {chapters.map((_, index) => (
              <span key={index} className={styles.dot} data-active={index === active} />
            ))}
          </div>
          <button type="button" onClick={() => go(active + 1)} disabled={edges.atEnd} aria-label="Next chapter" className={styles.roundButton}>
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
