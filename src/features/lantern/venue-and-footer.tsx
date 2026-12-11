import Image from 'next/image';
import { Download, Loader2, Navigation, Phone } from 'lucide-react';
import type { RsvpContact, WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { Reveal } from '@/components/layout/reveal';
import { formatTime } from '@/lib/format';
import { telHref } from '@/lib/safe-url';
import { cn } from '@/lib/utils';
import { Fireflies, SCENE_SRC, SectionTitle } from './ornaments';
import styles from './lantern.module.css';

/** The admin's maps link when set, otherwise a Google Maps search for the venue. */
function mapsHref(wedding: WeddingInfo): string | null {
  if (wedding.venueMapsUrl) return wedding.venueMapsUrl;
  const query = [wedding.venueName, wedding.venueAddress].filter(Boolean).join(', ');
  return query ? `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query }).toString()}` : null;
}

export function Venue({ wedding }: { wedding: WeddingInfo }) {
  if (!wedding.venueName && !wedding.venueAddress) return null;
  const href = mapsHref(wedding);
  return (
    <section id="venue" aria-labelledby="lantern-venue" className={cn(styles.section, 'scroll-mt-4')}>
      <div className={styles.column}>
        <SectionTitle id="lantern-venue" detail="lake">
          Where to find us
        </SectionTitle>
        <Reveal>
          {wedding.venueName && <p className={cn(styles.display, 'mt-8 text-[1.75rem] [overflow-wrap:anywhere]')}>{wedding.venueName}</p>}
          {wedding.venueAddress && <address className="mt-2 text-[1.0625rem] leading-[1.7] whitespace-pre-line text-muted-foreground not-italic">{wedding.venueAddress}</address>}
          <p className="mt-2 text-[1.0625rem] text-muted-foreground">From {formatTime(wedding.weddingDate)}</p>
        </Reveal>
        {href && (
          <a href={href} target="_blank" rel="noopener noreferrer" className={cn(styles.primary, 'mt-7 w-full')}>
            <Navigation className="size-4" aria-hidden="true" />
            Get directions
          </a>
        )}
      </div>
    </section>
  );
}

interface FooterProps {
  wedding: WeddingInfo;
  contacts: RsvpContact[];
  onDownload: () => void;
  downloading: boolean;
}

/** The last look back: the same painting, now after dark. */
export function LanternFooter({ wedding, contacts, onDownload, downloading }: FooterProps) {
  const [first, second] = coupleNames(wedding);
  return (
    <footer className={styles.night}>
      <div aria-hidden="true" className={cn(styles.picture, styles.nightPicture)}>
        <Image src={SCENE_SRC} alt="" fill sizes="(min-width: 30rem) 45rem, 150vw" className={styles.pictureImage} />
      </div>
      <Fireflies className="bottom-1/3" />
      <div className={cn(styles.column, styles.nightCopy)}>
        <p className="text-[1.0625rem]">We can’t wait to see you.</p>
        <p className={cn(styles.display, 'mt-2 text-[clamp(2rem,9.5vw,2.75rem)] text-inherit [overflow-wrap:anywhere]')}>
          {first} &amp; {second}
        </p>
        <div className="mt-8 grid gap-3">
          {contacts.map((contact) => {
            const tel = telHref(contact.phone);
            return (
              tel && (
                <a key={contact.id} href={tel} className={styles.duskButton}>
                  <Phone className="size-4" aria-hidden="true" />
                  Call {contact.name}
                </a>
              )
            );
          })}
          <button type="button" onClick={onDownload} disabled={downloading} className={styles.duskButton}>
            {downloading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Download className="size-4" aria-hidden="true" />}
            Download invitation card
          </button>
        </div>
      </div>
    </footer>
  );
}
