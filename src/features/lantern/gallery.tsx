'use client';

import { useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MediaImage } from '@/components/media/media-image';
import { cn } from '@/lib/utils';
import { SectionTitle } from './ornaments';
import styles from './lantern.module.css';

/**
 * Photos edge to edge, one at a time, the way a phone shows a story: native
 * swipe (scroll-snap) with a segmented bar across the top, and arrow buttons
 * for guests who don't swipe. Nothing moves by itself.
 */
export function Gallery({ images, names }: { images: string[]; names: [string, string] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setActive(Math.round(track.scrollLeft / track.clientWidth)));
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener('scroll', onScroll);
    };
  }, []);

  if (images.length === 0) return null;

  const goTo = (index: number) => {
    const track = trackRef.current;
    track?.scrollTo({ left: index * track.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section aria-labelledby="lantern-gallery" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="lantern-gallery" detail="path" flip>
          Photographs
        </SectionTitle>
      </div>
      <div className={styles.reel}>
        <div ref={trackRef} className={styles.reelTrack} role="region" aria-roledescription="carousel" aria-label={`Photos of ${names[0]} and ${names[1]}`} tabIndex={0}>
          {images.map((src, index) => (
            <figure key={`${src}-${index}`} aria-roledescription="slide" aria-label={`${index + 1} of ${images.length}`}>
              <MediaImage src={src} alt={`${names[0]} and ${names[1]}, photo ${index + 1}`} fill sizes="(min-width: 30rem) 30rem, 100vw" className="object-cover" />
            </figure>
          ))}
        </div>
        {images.length > 1 && (
          <div aria-hidden="true" className={styles.segments}>
            {images.map((src, index) => (
              <span key={`${src}-${index}`} data-on={index <= active} />
            ))}
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className={cn(styles.column, 'mt-4 flex items-center justify-between')}>
          <p aria-live="polite" className="text-[0.95rem] text-muted-foreground tabular-nums">
            {active + 1} of {images.length}
          </p>
          <div className="flex gap-3">
            <button type="button" className={styles.round} onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous photo">
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button type="button" className={styles.round} onClick={() => goTo(active + 1)} disabled={active === images.length - 1} aria-label="Next photo">
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
