import type { ReactNode } from 'react';
import type { RsvpContact, WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { cn } from '@/lib/utils';
import { Celebration } from './celebration';
import { DressCode } from './dress-code';
import { OpenedProvider, Petals, Rise, ScrollThread } from './fx';
import { Gallery } from './gallery';
import { CrimsonGreeting, CrimsonHero } from './hero';
import { ScratchHeart } from './scratch-heart';
import { StoryBook } from './story-book';
import { CrimsonFooter, Venue } from './venue-and-footer';
import styles from './crimson.module.css';

interface CrimsonInvitationProps {
  wedding: WeddingInfo;
  guestName: string;
  contacts: RsvpContact[];
  /** The RSVP form — composed in by src/app (it belongs to the rsvp feature). */
  rsvp: ReactNode;
  /** The envelope has been opened: entrance choreography and ambient layers start. */
  opened: boolean;
  onDownload: () => void;
  downloading: boolean;
}

/**
 * Template 5's invitation body: names and families over an animated terrace →
 * countdown → greeting with the scratch-off date → story book → the day →
 * dress code → gallery → venue → RSVP → save the date. Sections without data
 * simply drop out. While the guest reads, rose petals drift down the page and
 * a gold thread along the top fills as they scroll.
 */
export function CrimsonInvitation({ wedding, guestName, contacts, rsvp, opened, onDownload, downloading }: CrimsonInvitationProps) {
  const names = coupleNames(wedding);
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';

  return (
    <OpenedProvider value={opened}>
      <div className={styles.root}>
        {opened && (
          <>
            <ScrollThread />
            <Petals />
          </>
        )}
        <CrimsonHero wedding={wedding} />
        <CrimsonGreeting guestName={guestName} isHomeComing={isHomeComing} />
        <Rise className="mt-10" scale={0.9}>
          <ScratchHeart weddingDate={wedding.weddingDate} occasion={isHomeComing ? 'homecoming' : 'wedding'} />
        </Rise>
        {wedding.loveStory && <StoryBook story={wedding.loveStory} names={names} photoUrl={wedding.heroPhotoUrl} />}
        <Celebration wedding={wedding} />
        <DressCode wedding={wedding} />
        <Gallery images={wedding.galleryUrls} names={names} />
        <Venue wedding={wedding} />
        <section id="rsvp" aria-labelledby="rsvp-title" className={cn(styles.section, 'scroll-mt-4')}>
          <Rise y={30} className={cn(styles.column, styles.rsvpWrap)}>
            {rsvp}
          </Rise>
        </section>
        <CrimsonFooter wedding={wedding} contacts={contacts} onDownload={onDownload} downloading={downloading} />
      </div>
    </OpenedProvider>
  );
}
