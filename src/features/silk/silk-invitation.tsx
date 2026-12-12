'use client';

import type { ReactNode } from 'react';
import type { RsvpContact, WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { cn } from '@/lib/utils';
import { Details } from './details';
import { Gallery } from './gallery';
import { Explore, SilkHeader, SilkHero } from './hero';
import { Keepsake } from './keepsake';
import { Location } from './location';
import { InView, Petals, Silk } from './ornaments';
import { Countdown, Story } from './story';
import styles from './silk.module.css';

interface SilkInvitationProps {
  wedding: WeddingInfo;
  contacts: RsvpContact[];
  /** The RSVP form, composed in by src/app (it belongs to the rsvp feature). */
  rsvp: ReactNode;
  /** The envelope is open: the hero plays its entrance. */
  opened: boolean;
  onDownload: () => void;
  downloading: boolean;
  /** Present only when an uploaded track exists. */
  music?: { playing: boolean; onToggle: () => void };
}

/**
 * Template 9's invitation body, "Sage & Silk": white silk with pearl petals
 * drifting over it, a monogram bar on top. Hero (the open envelope) →
 * explore tiles → torn-paper countdown → story → the details (+ save our
 * date) → photo gallery → location + map → inline RSVP on an arched card →
 * save-the-date keepsake. Sections without data drop out.
 */
export function SilkInvitation({ wedding, contacts, rsvp, opened, onDownload, downloading, music }: SilkInvitationProps) {
  const names = coupleNames(wedding);
  return (
    <div className={cn(styles.tokens, styles.root)} data-opened={opened}>
      <Silk className={styles.rootSilk} />
      <Petals className={styles.pagePetals} />
      <SilkHeader names={names} music={music} />
      <div className={styles.page}>
        <SilkHero wedding={wedding} />
        <Explore wedding={wedding} />
        <Countdown wedding={wedding} />
        {wedding.loveStory?.trim() && <Story wedding={wedding} />}
        <Details wedding={wedding} />
        <Gallery images={wedding.galleryUrls} names={names} />
        <Location wedding={wedding} />
        <section id="rsvp" aria-labelledby="rsvp-title" className={styles.section}>
          <InView className={cn(styles.reply, styles.rise)}>{rsvp}</InView>
        </section>
        <Keepsake wedding={wedding} contacts={contacts} onDownload={onDownload} downloading={downloading} />
      </div>
    </div>
  );
}
