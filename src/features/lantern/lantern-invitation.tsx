import type { ReactNode } from 'react';
import type { RsvpContact, WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { cn } from '@/lib/utils';
import { Celebration } from './celebration';
import { DressCode } from './dress-code';
import { Gallery } from './gallery';
import { LanternHero, Letter } from './hero';
import { Lantern } from './ornaments';
import { Story } from './story';
import { LanternFooter, Venue } from './venue-and-footer';
import styles from './lantern.module.css';

interface LanternInvitationProps {
  wedding: WeddingInfo;
  guestName: string;
  contacts: RsvpContact[];
  /** The RSVP form, composed in by src/app (it belongs to the rsvp feature). */
  rsvp: ReactNode;
  /** The lantern has been lit: the hero's names come in. */
  opened: boolean;
  onDownload: () => void;
  downloading: boolean;
}

/**
 * Template 6's invitation body, "Lantern Dusk": one evening, top to bottom.
 * The painting at golden hour → a letter → nightfall with the countdown and
 * the day's events → venue → dress code → story → photos → RSVP → the same
 * painting after dark. Sections without data drop out.
 */
export function LanternInvitation({ wedding, guestName, contacts, rsvp, opened, onDownload, downloading }: LanternInvitationProps) {
  const names = coupleNames(wedding);
  return (
    <div className={cn(styles.tokens, styles.root)} data-opened={opened}>
      <LanternHero wedding={wedding} />
      <Letter wedding={wedding} guestName={guestName} />
      <Celebration wedding={wedding} />
      <Venue wedding={wedding} />
      <DressCode wedding={wedding} />
      {wedding.loveStory && <Story story={wedding.loveStory} names={names} photoUrl={wedding.heroPhotoUrl} />}
      <Gallery images={wedding.galleryUrls} names={names} />
      <section id="rsvp" aria-labelledby="rsvp-title" className={cn(styles.section, 'scroll-mt-4')}>
        <div className={styles.column}>
          <div className={styles.reply} data-lit="true">
            <span aria-hidden="true" className={styles.replyLantern}>
              <Lantern className="relative h-28" />
            </span>
            {rsvp}
          </div>
        </div>
      </section>
      <LanternFooter wedding={wedding} contacts={contacts} onDownload={onDownload} downloading={downloading} />
    </div>
  );
}
