import type { GuestDetails, RsvpContact, WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { cn } from '@/lib/utils';
import { ArchCard, Closing, Contacts, Countdown, GardenPicture, OrderOfDay, Photographs, Reply, Story, Venue } from './sections';
import styles from './garden-invitation.module.css';

interface GardenInvitationProps {
  wedding: WeddingInfo;
  guest: GuestDetails;
  guestName: string;
  contacts: RsvpContact[];
  /** Opens the shared RSVP sheet (composed in by src/app). */
  onRsvp: () => void;
}

/**
 * Template 2's invitation body, "A Garden in Bloom". It starts on the frame
 * the opening ends on (the painting, the names at its foot), then the card,
 * the time left, the story, the photos, the day, the venue, the reply, the
 * contacts and a letter's close. Sections without data drop out. Must render
 * under the opening from the first paint: the opening fades out onto it.
 */
export function GardenInvitation({ wedding, guest, guestName, contacts, onRsvp }: GardenInvitationProps) {
  const names = coupleNames(wedding);
  return (
    <div className={cn(styles.root, styles.layout)}>
      <GardenPicture names={names} />
      <div className={styles.pages}>
        <ArchCard wedding={wedding} guestName={guestName} />
        <Countdown weddingDate={wedding.weddingDate} />
        {wedding.loveStory && <Story story={wedding.loveStory} photoUrl={wedding.heroPhotoUrl} names={names} />}
        <Photographs images={wedding.galleryUrls} names={names} />
        <OrderOfDay timeline={wedding.timeline} />
        <Venue wedding={wedding} />
        <Reply wedding={wedding} guest={guest} onRespond={onRsvp} />
        <Contacts contacts={contacts} />
        <Closing names={names} />
      </div>
    </div>
  );
}
