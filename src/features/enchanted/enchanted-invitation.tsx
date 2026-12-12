import type { ReactNode } from 'react';
import type { RsvpContact, WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { cn } from '@/lib/utils';
import { Butterflies } from './butterflies';
import { Celebration, Countdown } from './day';
import { DressCode } from './dress-code';
import { EnchantedFooter } from './footer';
import { FloralFrame } from './frame';
import { Gallery } from './gallery';
import { EnchantedHero, Letter } from './hero';
import { ButterflyDefs, Corners } from './ornaments';
import { Story } from './story';
import { Venue } from './venue';
import styles from './enchanted.module.css';

interface EnchantedInvitationProps {
  wedding: WeddingInfo;
  guestName: string;
  contacts: RsvpContact[];
  /** The RSVP form, composed in by src/app (it belongs to the rsvp feature). */
  rsvp: ReactNode;
  /** Through the door: the hero plays its entrance. */
  opened: boolean;
  onDownload: () => void;
  downloading: boolean;
}

/**
 * Template 8's invitation body, "Enchanted Door": ivory paper inside a fixed
 * frame of burgundy dahlias, with red butterflies wandering over it. Hero →
 * letter → story on a gold thread → countdown → join us (+ order of the day,
 * save the date) → dress code → photo reel → venue + painted map → inline
 * RSVP → sign-off. Sections without data drop out.
 */
export function EnchantedInvitation({ wedding, guestName, contacts, rsvp, opened, onDownload, downloading }: EnchantedInvitationProps) {
  const names = coupleNames(wedding);
  return (
    <div className={cn(styles.tokens, styles.root)} data-opened={opened}>
      <ButterflyDefs />
      <FloralFrame />
      <div className={styles.page}>
        <EnchantedHero wedding={wedding} />
        <Letter wedding={wedding} guestName={guestName} />
        {wedding.loveStory && <Story story={wedding.loveStory} names={names} />}
        <Countdown wedding={wedding} />
        <Celebration wedding={wedding} />
        <DressCode wedding={wedding} />
        <Gallery images={wedding.galleryUrls} names={names} />
        <Venue wedding={wedding} />
        <section id="rsvp" aria-labelledby="rsvp-title" className={styles.section}>
          <div className={cn(styles.card, styles.reply)}>
            <Corners />
            {rsvp}
          </div>
        </section>
        <EnchantedFooter wedding={wedding} contacts={contacts} onDownload={onDownload} downloading={downloading} />
      </div>
      <Butterflies count={6} mode="fixed" releasable />
    </div>
  );
}
