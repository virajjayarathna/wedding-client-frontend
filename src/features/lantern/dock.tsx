'use client';

import { MapPin, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import styles from './lantern.module.css';

interface LanternDockProps {
  /** The guest has already replied. */
  answered: boolean;
  hasVenue: boolean;
  /** Present only when an uploaded track exists. */
  music?: { playing: boolean; onToggle: () => void };
}

/** Sections the links would cover something important in: the names and date, the send button. */
const CLEAR_OF = ['lantern-hero', 'rsvp'];

/**
 * Reply and directions, always under the thumb. The links step aside over
 * the hero and the RSVP form; the music button stays throughout.
 */
export function LanternDock({ answered, hasVenue, music }: LanternDockProps) {
  const [away, setAway] = useState(true);

  useEffect(() => {
    const inView = new Set<string>();
    // Only the lower part of the screen counts: that's where the links sit.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) inView.add(target.id);
          else inView.delete(target.id);
        }
        setAway(inView.size > 0);
      },
      { rootMargin: '-60% 0px 0px 0px' },
    );
    for (const id of CLEAR_OF) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <div className={cn(styles.tokens, styles.dock)} data-away={away}>
      <nav aria-label="Quick links" className={styles.dockPill} inert={away}>
        {hasVenue && (
          <a href="#venue" className={styles.dockLink}>
            <MapPin className="size-[1.15rem]" aria-hidden="true" />
            Venue
          </a>
        )}
        <a href="#rsvp" className={cn(styles.primary, 'px-7')}>
          {answered ? 'Your reply' : 'RSVP'}
        </a>
      </nav>
      {music && (
        <button type="button" onClick={music.onToggle} aria-pressed={music.playing} aria-label="Background music" className={cn(styles.round, styles.dockMusic)}>
          {music.playing ? <Volume2 className="size-5" aria-hidden="true" /> : <VolumeX className="size-5" aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
