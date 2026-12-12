'use client';

import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { MediaImage } from '@/components/media/media-image';
import { cn } from '@/lib/utils';
import { InView, SectionTitle } from './ornaments';
import styles from './enchanted.module.css';

/** Tall, short, tall… on the left; short, tall, short… on the right, like the design's reel wall. */
const LEFT_RATIOS = ['3 / 4.3', '3 / 3.4', '3 / 4'];
const RIGHT_RATIOS = ['3 / 3.3', '3 / 4.1', '3 / 3.6'];

/**
 * "Captured Moments": two columns of photos that wipe up into place and
 * drift at different speeds as the page scrolls. A tap opens them full
 * screen, to swipe through.
 */
export function Gallery({ images, names }: { images: string[]; names: [string, string] }) {
  const [open, setOpen] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const leftY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [26, -26]);
  const rightY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [-18, 34]);
  if (images.length === 0) return null;

  const columns: Array<Array<{ src: string; index: number }>> = [[], []];
  images.forEach((src, index) => columns[index % 2]?.push({ src, index }));

  return (
    <section id="photos" aria-labelledby="enchanted-gallery" className={styles.section}>
      <SectionTitle id="enchanted-gallery" eyebrow="Reels from our story">
        Captured Moments
      </SectionTitle>
      <div ref={ref} className={cn(styles.reel, images.length === 1 && styles.reelSingle)}>
        {columns.map((column, side) =>
          column.length === 0 ? null : (
            <m.ul key={side} className={styles.reelColumn} style={{ y: side === 0 ? leftY : rightY }}>
              {column.map(({ src, index }, row) => (
                <InView as="li" key={`${src}-${index}`} style={{ '--i': row } as CSSProperties}>
                  <button
                    type="button"
                    onClick={() => setOpen(index)}
                    className={styles.photo}
                    style={{ aspectRatio: images.length === 1 ? '4 / 5' : (side === 0 ? LEFT_RATIOS : RIGHT_RATIOS)[row % 3] }}
                    aria-label={`Open photo ${index + 1} of ${images.length}`}
                  >
                    <MediaImage src={src} alt="" fill sizes="(min-width: 30rem) 14rem, 46vw" className={styles.photoImage} />
                  </button>
                </InView>
              ))}
            </m.ul>
          ),
        )}
      </div>
      {open !== null && <Viewer images={images} names={names} start={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

function Viewer({ images, names, start, onClose }: { images: string[]; names: [string, string]; start: number; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(start);

  useEffect(() => {
    const dialog = dialogRef.current;
    const track = trackRef.current;
    if (!dialog || !track) return;
    dialog.showModal();
    track.scrollTo({ left: start * track.clientWidth, behavior: 'instant' });
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = previous;
      dialog.close();
    };
  }, [start]);

  const go = (delta: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = Math.min(images.length - 1, Math.max(0, active + delta));
    track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' });
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        // Let React unmount it (Escape, Android back); the cleanup closes it.
        event.preventDefault();
        onClose();
      }}
      className={styles.viewer}
      aria-label={`Photos of ${names[0]} and ${names[1]}`}
    >
      <div
        ref={trackRef}
        className={styles.viewerTrack}
        tabIndex={0}
        role="region"
        aria-label="Swipe for more photos"
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget;
          if (clientWidth > 0) setActive(Math.round(scrollLeft / clientWidth));
        }}
      >
        {images.map((src, index) => (
          <figure key={`${src}-${index}`}>
            <MediaImage src={src} alt={`${names[0]} and ${names[1]}, photo ${index + 1}`} fill sizes="100vw" className="object-contain" />
          </figure>
        ))}
      </div>
      <div className={styles.viewerBar}>
        <button type="button" onClick={() => go(-1)} disabled={active === 0} aria-label="Previous photo" className={styles.round}>
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <p aria-live="polite" className={styles.viewerCount}>
          {active + 1} of {images.length}
        </p>
        <button type="button" onClick={() => go(1)} disabled={active === images.length - 1} aria-label="Next photo" className={styles.round}>
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>
      <button type="button" onClick={onClose} aria-label="Close photos" className={cn(styles.round, styles.viewerClose)}>
        <X className="size-5" aria-hidden="true" />
      </button>
    </dialog>
  );
}
