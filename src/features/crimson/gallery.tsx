'use client';

import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MediaImage } from '@/components/media/media-image';
import { cn } from '@/lib/utils';
import { Burst, haptic, Rise } from './fx';
import { SectionTitle } from './ornaments';
import styles from './crimson.module.css';

const pad = (value: number) => String(value).padStart(2, '0');
const DOUBLE_TAP_MS = 320;

/**
 * Photos in arched mats on a native scroll-snap track: swipe works out of
 * the box, the snapped photo scales up and slowly pushes in, the counter
 * rolls over, and double-tapping a photo throws it a burst of hearts.
 */
export function Gallery({ images, names }: { images: string[]; names: [string, string] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const lastTapRef = useRef<{ index: number; at: number } | null>(null);
  const [active, setActive] = useState(0);
  const [burst, setBurst] = useState<{ index: number; key: number }>({ index: -1, key: 0 });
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
    haptic(6);
    track.scrollTo({ left: child.offsetLeft + child.offsetWidth / 2 - track.clientWidth / 2, behavior: reduced ? 'auto' : 'smooth' });
  };

  const tap = (index: number, now: number) => {
    const last = lastTapRef.current;
    if (last && last.index === index && now - last.at < DOUBLE_TAP_MS) {
      lastTapRef.current = null;
      haptic([10, 30, 10]);
      setBurst((current) => ({ index, key: current.key + 1 }));
    } else {
      lastTapRef.current = { index, at: now };
    }
  };

  return (
    <section aria-labelledby="crimson-gallery" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="crimson-gallery" eyebrow="Moments we treasure" lead="Photo" accent="Gallery" />
      </div>

      <Rise y={34}>
        <div
          ref={trackRef}
          className={cn(styles.track, 'mx-auto max-w-3xl')}
          role="region"
          aria-roledescription="carousel"
          aria-label={`Photos of ${names[0]} and ${names[1]}`}
          tabIndex={0}
        >
          {images.map((src, index) => (
            <figure
              key={`${src}-${index}`}
              className={styles.arch}
              data-active={index === active}
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${images.length}`}
              onClick={(event) => tap(index, event.timeStamp)}
            >
              <div className={styles.archImage}>
                <MediaImage src={src} alt={`Photo ${index + 1} of ${names[0]} and ${names[1]}`} fill sizes="(min-width: 640px) 17rem, 62vw" className="object-cover" />
              </div>
              {burst.index === index && <Burst fireKey={burst.key} count={12} radius={110} />}
            </figure>
          ))}
        </div>
      </Rise>

      {images.length > 1 && (
        <div className={cn(styles.column, 'mt-4 flex flex-col items-center gap-3')}>
          <div className="flex items-center gap-6">
            <button type="button" className={styles.roundButton} onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous photo">
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <p className={cn(styles.display, 'relative flex h-6 min-w-24 items-center justify-center gap-1.5 overflow-hidden text-[0.95rem] tracking-[0.2em] text-muted-foreground')} aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                <m.span
                  key={active}
                  initial={reduced ? false : { y: '100%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={reduced ? { opacity: 0 } : { y: '-100%', opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  {pad(active + 1)}
                </m.span>
              </AnimatePresence>
              <span>/ {pad(images.length)}</span>
            </p>
            <button type="button" className={styles.roundButton} onClick={() => goTo(active + 1)} disabled={active === images.length - 1} aria-label="Next photo">
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {images.map((src, index) => (
              <span key={`${src}-${index}`} className={styles.dot} data-active={index === active} />
            ))}
          </div>
          <p aria-hidden="true" className={cn(styles.caps, 'mt-1 text-[0.58rem]')}>
            Double-tap a photo to love it
          </p>
        </div>
      )}
    </section>
  );
}
