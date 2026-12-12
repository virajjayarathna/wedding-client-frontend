'use client';

import { CalendarDays, Heart, House, Image as ImageIcon, MailOpen, MapPin, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import styles from './silk.module.css';

interface SilkTabBarProps {
  hasStory: boolean;
  hasVenue: boolean;
  hasPhotos: boolean;
}

interface Tab {
  id: string;
  label: string;
  icon: LucideIcon;
}

/**
 * The design's bar under the thumb: labelled tabs either side of a raised
 * round RSVP button. A small sage dot marks the section on screen and the
 * RSVP button lifts when the form is reached. It slides up once the
 * envelope is open, and steps aside while the guest types.
 */
export function SilkTabBar({ hasStory, hasVenue, hasPhotos }: SilkTabBarProps) {
  const side: Tab[] = [
    { id: 'home', label: 'Home', icon: House },
    { id: 'details', label: 'Details', icon: CalendarDays },
    ...(hasPhotos ? [{ id: 'gallery', label: 'Gallery', icon: ImageIcon }] : []),
    ...(hasVenue ? [{ id: 'location', label: 'Location', icon: MapPin }] : []),
  ];
  // Without photos or a venue, the story fills the right-hand side.
  if (side.length < 4 && hasStory) side.splice(2, 0, { id: 'story', label: 'Story', icon: Heart });
  const half = Math.ceil(side.length / 2);
  const left = side.slice(0, half);
  const right = side.slice(half);
  const ids = [...side.map((tab) => tab.id), 'rsvp'].join(' ');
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

  const link = ({ id, label, icon: Icon }: Tab) => (
    <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} className={styles.tab}>
      <Icon className="size-[1.15rem]" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );

  return (
    <div className={cn(styles.tokens, styles.dock)}>
      <nav aria-label="Invitation sections" className={styles.tabBar}>
        <div className={styles.tabSide}>{left.map(link)}</div>
        <a href="#rsvp" aria-current={active === 'rsvp' ? 'location' : undefined} className={styles.tabRsvp}>
          <span aria-hidden="true" className={styles.tabRsvpDisc}>
            <MailOpen className="size-5" />
          </span>
          <span>RSVP</span>
        </a>
        <div className={styles.tabSide}>{right.map(link)}</div>
      </nav>
    </div>
  );
}
