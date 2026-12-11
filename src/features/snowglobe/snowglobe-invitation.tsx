import type { ReactNode } from 'react';
import type { RsvpContact, WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { cn } from '@/lib/utils';
import { Countdown, TheDay } from './day';
import { DressCode } from './dress-code';
import { SnowglobeFooter } from './footer';
import { Gallery } from './gallery';
import { Letter, SnowglobeHero } from './hero';
import { SnowCap, SnowCouple } from './ornaments';
import { Snowfall } from './snowfall';
import { Story } from './story';
import { Venue } from './venue';
import styles from './snowglobe.module.css';

interface SnowglobeInvitationProps {
  wedding: WeddingInfo;
  guestName: string;
  contacts: RsvpContact[];
  /** The RSVP form, composed in by src/app (it belongs to the rsvp feature). */
  rsvp: ReactNode;
  /** The guest is through the glass: the pines part and the names come in. */
  opened: boolean;
  onDownload: () => void;
  downloading: boolean;
}

/**
 * Template 7's invitation body, "Winter Snow Globe": the world inside the
 * globe, then back out to the globe on its stand. Valley → letter →
 * countdown baubles → the day → venue → dress code → story in the snow →
 * photos → RSVP → globe. Sections without data drop out.
 */
export function SnowglobeInvitation({ wedding, guestName, contacts, rsvp, opened, onDownload, downloading }: SnowglobeInvitationProps) {
  const names = coupleNames(wedding);
  return (
    <div className={cn(styles.tokens, styles.root)} data-opened={opened}>
      <SnowglobeHero wedding={wedding} />
      <Letter wedding={wedding} guestName={guestName} />
      <Countdown weddingDate={wedding.weddingDate} />
      <TheDay wedding={wedding} />
      <Venue wedding={wedding} />
      <DressCode wedding={wedding} />
      {wedding.loveStory && <Story story={wedding.loveStory} names={names} photoUrl={wedding.heroPhotoUrl} />}
      <Gallery images={wedding.galleryUrls} names={names} />
      <section id="rsvp" aria-labelledby="rsvp-title" className={styles.section}>
        <div className={styles.column}>
          <SnowCouple className={styles.snowCouple} />
          <div className={cn(styles.card, styles.reply)}>
            <SnowCap />
            {rsvp}
          </div>
        </div>
      </section>
      <SnowglobeFooter wedding={wedding} contacts={contacts} onDownload={onDownload} downloading={downloading} />
      <Snowfall />
    </div>
  );
}
