'use client';

import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { MediaImage } from '@/components/media/media-image';
import { cn } from '@/lib/utils';
import { InView, SectionTitle } from './ornaments';
import styles from './silk.module.css';

/**
 * "PHOTO Gallery": photos in groups of three — one tall, arched at the top,
 * beside two short ones — the tall side swapping every group. Each photo
 * unveils upwards with a slow settle as it scrolls in; a tap opens them full
 * screen, to swipe through.
 */
export function Gallery({ images, names }: { images: string[]; names: [string, string] }) {
  const [open, setOpen] = useState<number | null>(null);
  if (images.length === 0) return null;

  return (
    <section id="gallery" aria-labelledby="silk-gallery" className={styles.section}>
      <SectionTitle id="silk-gallery" eyebrow="Our precious moments" lead="Photo" script="Gallery" />
      <ul className={cn(styles.bento, images.length === 1 && styles.bentoSingle)}>
        {images.map((src, index) => {
          const slot = index % 3;
          const flipped = Math.floor(index / 3) % 2 === 1;
          return (
            <InView
              as="li"
              key={`${src}-${index}`}
              className={cn(styles.bentoItem, slot === 0 && styles.bentoTall, slot === 0 && flipped && styles.bentoTallRight)}
              style={{ '--i': slot } as CSSProperties}
            >
              <button type="button" onClick={() => setOpen(index)} className={styles.photo} aria-label={`Open photo ${index + 1} of ${images.length}`}>
                <MediaImage src={src} alt="" fill sizes="(min-width: 30rem) 14rem, 46vw" className={styles.photoImage} />
              </button>
            </InView>
          );
        })}
      </ul>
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
