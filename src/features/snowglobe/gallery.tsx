'use client';

import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MediaImage } from '@/components/media/media-image';
import { cn } from '@/lib/utils';
import { SectionTitle, SnowCap } from './ornaments';
import styles from './snowglobe.module.css';

/** One full width, then a pair, and so on; a photo left without a partner gets the full width too. */
function isWide(index: number, count: number): boolean {
  return index % 3 === 0 || (index % 3 === 1 && index === count - 1);
}

/** Framed photos with snow on their top edges. A tap opens them full screen, to swipe through. */
export function Gallery({ images, names }: { images: string[]; names: [string, string] }) {
  const [open, setOpen] = useState<number | null>(null);
  if (images.length === 0) return null;

  return (
    <section id="photos" aria-labelledby="snowglobe-gallery" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="snowglobe-gallery">Photographs</SectionTitle>
        <ul className={styles.wall}>
          {images.map((src, index) => {
            const wide = isWide(index, images.length);
            return (
              <li key={`${src}-${index}`} data-wide={wide}>
                <button type="button" onClick={() => setOpen(index)} className={styles.frame} aria-label={`Open photo ${index + 1} of ${images.length}`}>
                  <span className={styles.framePhoto}>
                    <MediaImage src={src} alt="" fill sizes={wide ? '(min-width: 30rem) 27rem, 90vw' : '(min-width: 30rem) 14rem, 45vw'} className="object-cover" />
                  </span>
                  <SnowCap className={styles.frameCap} />
                </button>
              </li>
            );
          })}
        </ul>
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
      <p aria-live="polite" className={styles.viewerCount}>
        {active + 1} of {images.length}
      </p>
      <button type="button" onClick={onClose} aria-label="Close photos" className={cn(styles.round, styles.viewerClose)}>
        <X className="size-5" aria-hidden="true" />
      </button>
    </dialog>
  );
}
