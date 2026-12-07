import type { ReactNode } from 'react';
import type { RsvpContact, WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { Reveal } from '@/components/layout/reveal';
import { cn } from '@/lib/utils';
import { ArchGallery } from './arch-gallery';
import { Celebration } from './celebration';
import { DressCode } from './dress-code';
import { HeirloomGreeting, HeirloomHero } from './hero';
import { ScratchHeart } from './scratch-heart';
import { StoryBook } from './story-book';
import { HeirloomFooter, Venue } from './venue-and-footer';
import styles from './heirloom.module.css';

interface HeirloomInvitationProps {
  wedding: WeddingInfo;
  guestName: string;
  contacts: RsvpContact[];
  /** The RSVP form — composed in by src/app (it belongs to the rsvp feature). */
  rsvp: ReactNode;
  onDownload: () => void;
  downloading: boolean;
}

/**
 * Template 3's invitation body, in the order of the design: names and
 * families → countdown → greeting with the scratch-off date → story book →
 * the day → dress code → gallery → venue → RSVP → save the date. Sections without data
 * (no story, no photos, no venue) simply drop out.
 */
export function HeirloomInvitation({ wedding, guestName, contacts, rsvp, onDownload, downloading }: HeirloomInvitationProps) {
  const names = coupleNames(wedding);
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';

  return (
    <div className={styles.root}>
      <HeirloomHero wedding={wedding} />
      <HeirloomGreeting guestName={guestName} isHomeComing={isHomeComing} />
      <Reveal className="mt-10">
        <ScratchHeart weddingDate={wedding.weddingDate} />
      </Reveal>
      {wedding.loveStory && <StoryBook story={wedding.loveStory} names={names} photoUrl={wedding.heroPhotoUrl} />}
      <Celebration wedding={wedding} />
      <DressCode wedding={wedding} />
      <ArchGallery images={wedding.galleryUrls} names={names} />
      <Venue wedding={wedding} />
      <section id="rsvp" aria-labelledby="rsvp-title" className={cn(styles.section, 'scroll-mt-4')}>
        <div className={styles.column}>{rsvp}</div>
      </section>
      <HeirloomFooter wedding={wedding} contacts={contacts} onDownload={onDownload} downloading={downloading} />
    </div>
  );
}
