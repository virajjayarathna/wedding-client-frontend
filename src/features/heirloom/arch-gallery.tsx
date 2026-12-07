'use client';

import { useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MediaImage } from '@/components/media/media-image';
import { cn } from '@/lib/utils';
import { SectionTitle } from './ornaments';
import styles from './heirloom.module.css';

const pad = (value: number) => String(value).padStart(2, '0');

/**
 * Photos in arched mats on a native scroll-snap track: swipe works out of
 * the box, arrows and dots follow the snapped photo, and nothing is lost
 * without JavaScript.
 */
export function ArchGallery({ images, names }: { images: string[]; names: [string, string] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();

  // The snapped photo is whichever is closest to the track's centre.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const centre = track.scrollLeft + track.clientWidth / 2;
        let best = 0;
        let bestDistance = Number.POSITIVE_INFINITY;
        Array.from(track.children).forEach((child, index) => {
          const element = child as HTMLElement;
          const distance = Math.abs(element.offsetLeft + element.offsetWidth / 2 - centre);
          if (distance < bestDistance) {
            bestDistance = distance;
            best = index;
          }
        });
        setActive(best);
      });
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
    const child = track?.children.item(index);
    if (!track || !(child instanceof HTMLElement)) return;
    track.scrollTo({ left: child.offsetLeft + child.offsetWidth / 2 - track.clientWidth / 2, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section aria-labelledby="heirloom-gallery" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="heirloom-gallery" eyebrow="Moments we treasure" lead="Photo" accent="Gallery" />
      </div>

      <div
        ref={trackRef}
        className={cn(styles.track, 'mx-auto max-w-3xl')}
        role="region"
        aria-roledescription="carousel"
        aria-label={`Photos of ${names[0]} and ${names[1]}`}
        tabIndex={0}
      >
        {images.map((src, index) => (
          <figure key={`${src}-${index}`} className={styles.arch} data-active={index === active} aria-roledescription="slide" aria-label={`${index + 1} of ${images.length}`}>
            <div className={styles.archImage}>
              <MediaImage src={src} alt={`Photo ${index + 1} of ${names[0]} and ${names[1]}`} fill sizes="(min-width: 640px) 17rem, 62vw" className="object-cover" />
            </div>
          </figure>
        ))}
      </div>

      {images.length > 1 && (
        <div className={cn(styles.column, 'mt-4 flex flex-col items-center gap-3')}>
          <div className="flex items-center gap-6">
            <button type="button" className={styles.roundButton} onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous photo">
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <p className={cn(styles.display, 'min-w-16 text-center text-[0.95rem] tracking-[0.2em] text-muted-foreground')} aria-live="polite">
              {pad(active + 1)} / {pad(images.length)}
            </p>
            <button type="button" className={styles.roundButton} onClick={() => goTo(active + 1)} disabled={active === images.length - 1} aria-label="Next photo">
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            {images.map((src, index) => (
              <span key={`${src}-${index}`} className={cn('size-1.5 rounded-full transition-colors', index === active ? 'bg-ornament' : 'bg-ornament/30')} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
