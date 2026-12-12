'use client';

import { CalendarDays, Heart, House, Images, Mail, MapPin, Music2, VolumeX, type LucideIcon } from 'lucide-react';
import { useEffect, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import styles from './enchanted.module.css';

interface EnchantedTabBarProps {
  hasStory: boolean;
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
 * The design's pill under the thumb: one icon per section, a gold disc that
 * glides to the section on screen, and the round gold music button beside
 * it. Sections without data have no tab. It steps aside while the guest types.
 */
export function EnchantedTabBar({ hasStory, hasVenue, hasPhotos, music }: EnchantedTabBarProps) {
  const tabs: Tab[] = [
    { id: 'home', label: 'Home', icon: House },
    ...(hasStory ? [{ id: 'story', label: 'Our story', icon: Heart }] : []),
    { id: 'day', label: 'The day', icon: CalendarDays },
    ...(hasPhotos ? [{ id: 'photos', label: 'Photos', icon: Images }] : []),
    ...(hasVenue ? [{ id: 'venue', label: 'Venue', icon: MapPin }] : []),
    { id: 'rsvp', label: 'RSVP', icon: Mail },
  ];
  const ids = tabs.map((tab) => tab.id).join(' ');
  const [active, setActive] = useState('home');

  useEffect(() => {
    // Whichever of these sections crosses the middle of the screen is "here".
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) if (isIntersecting) setActive(target.id);
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    for (const id of ids.split(' ')) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [ids]);

  const index = Math.max(0, tabs.findIndex((tab) => tab.id === active));

  return (
    <div className={cn(styles.tokens, styles.dock)}>
      <nav aria-label="Invitation sections" className={styles.tabBar} style={{ '--count': tabs.length, '--at': index } as CSSProperties}>
        <span aria-hidden="true" className={styles.tabDisc} />
        {tabs.map(({ id, label, icon: Icon }) => (
          <a key={id} href={`#${id}`} aria-label={label} aria-current={active === id ? 'location' : undefined} className={styles.tab}>
            <Icon className="size-[1.2rem]" aria-hidden="true" />
          </a>
        ))}
      </nav>
      {music && (
        <button type="button" onClick={music.onToggle} aria-pressed={music.playing} aria-label="Background music" className={cn(styles.gold, styles.sound)} data-playing={music.playing}>
          {music.playing ? <Music2 className="size-5" aria-hidden="true" /> : <VolumeX className="size-5" aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
