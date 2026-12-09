import type { ReactNode } from 'react';
import type { RsvpContact, WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { Reveal } from '@/components/layout/reveal';
import { cn } from '@/lib/utils';
import { Chapters } from './chapters';
import { DateCard } from './date-card';
import { PavilionDressCode } from './dress-code';
import { Mosaic } from './gallery';
import { PavilionGreeting, PavilionHero } from './hero';
import { Programme } from './programme';
import { PavilionFooter, Postcard } from './venue-and-footer';
import styles from './pavilion.module.css';

interface PavilionInvitationProps {
  wedding: WeddingInfo;
  guestName: string;
  contacts: RsvpContact[];
  /** The RSVP form — composed in by src/app (it belongs to the rsvp feature). */
  rsvp: ReactNode;
  onDownload: () => void;
  downloading: boolean;
}

/**
 * Template 4's invitation body — "Gilded Pavilion". Read top to bottom like
 * a stationery suite: the invitation card (names, arch, countdown) → a
 * personal greeting → the folded date card → story chapters → order of the
 * day → dress code → photo mosaic → venue postcard → RSVP card → sign-off.
 * Sections without data (no story, photos, venue, dress code) drop out.
 */
export function PavilionInvitation({ wedding, guestName, contacts, rsvp, onDownload, downloading }: PavilionInvitationProps) {
  const names = coupleNames(wedding);
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';

  return (
    <div className={styles.root}>
      <PavilionHero wedding={wedding} />
      <PavilionGreeting guestName={guestName} isHomeComing={isHomeComing} />
      <DateCard weddingDate={wedding.weddingDate} venueName={wedding.venueName} />
      {wedding.loveStory && <Chapters story={wedding.loveStory} names={names} photoUrl={wedding.heroPhotoUrl} />}
      <Programme wedding={wedding} />
      <PavilionDressCode wedding={wedding} />
      <Mosaic images={wedding.galleryUrls} names={names} />
      <Postcard wedding={wedding} />
      <section id="rsvp" aria-labelledby="rsvp-title" className={cn(styles.section, 'scroll-mt-4')}>
        <div className={styles.column}>
          <Reveal className={cn(styles.sheet, 'px-5 pt-12 pb-9')}>{rsvp}</Reveal>
        </div>
      </section>
      <PavilionFooter wedding={wedding} contacts={contacts} onDownload={onDownload} downloading={downloading} />
    </div>
  );
}
