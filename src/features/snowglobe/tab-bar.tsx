'use client';

import { CalendarDays, House, Images, Mail, MapPin, Volume2, VolumeX, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import styles from './snowglobe.module.css';

interface SnowglobeTabBarProps {
  /** The guest has already replied. */
  answered: boolean;
  hasVenue: boolean;
  hasPhotos: boolean;
  /** Present only when an uploaded track exists. */
  music?: { playing: boolean; onToggle: () => void };
}

interface Tab {
  id: string;
  label: string;
  icon: LucideIcon;
}

/**
 * The invitation as an app: a tab bar under the thumb that marks where the
 * guest is, with the reply raised in the middle. Music sits top right.
 */
export function SnowglobeTabBar({ answered, hasVenue, hasPhotos, music }: SnowglobeTabBarProps) {
  const [active, setActive] = useState<string | null>('home');
  const tabs: Tab[] = [
    { id: 'home', label: 'Home', icon: House },
    { id: 'day', label: 'The day', icon: CalendarDays },
    ...(hasVenue ? [{ id: 'venue', label: 'Venue', icon: MapPin }] : []),
    ...(hasPhotos ? [{ id: 'photos', label: 'Photos', icon: Images }] : []),
  ];
  // In the middle, however many of the others there are.
  tabs.splice(Math.ceil(tabs.length / 2), 0, { id: 'rsvp', label: answered ? 'My reply' : 'RSVP', icon: Mail });
  const ids = tabs.map((tab) => tab.id).join(' ');

  useEffect(() => {
    // Whichever of these sections crosses the middle of the screen is "here".
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) setActive(target.id);
          else setActive((current) => (current === target.id ? null : current));
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    for (const id of ids.split(' ')) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [ids]);

  return (
    <div className={styles.tokens}>
      <nav aria-label="Invitation sections" className={styles.tabBar}>
        {tabs.map(({ id, label, icon: Icon }) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} className={cn(styles.tab, id === 'rsvp' && styles.tabReply)}>
            <span className={styles.tabIcon}>
              <Icon className="size-[1.3rem]" aria-hidden="true" />
            </span>
            {label}
          </a>
        ))}
      </nav>
      {music && (
        <button type="button" onClick={music.onToggle} aria-pressed={music.playing} aria-label="Background music" className={cn(styles.round, styles.sound)}>
          {music.playing ? <Volume2 className="size-5" aria-hidden="true" /> : <VolumeX className="size-5" aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
