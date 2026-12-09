'use client';

import { Download, Loader2, MapPin, Phone, Volume2, VolumeX } from 'lucide-react';
import type { RsvpContact, WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { Reveal } from '@/components/layout/reveal';
import { WEDDING_TIME_ZONE, formatLongDate, formatTime } from '@/lib/format';
import { telHref } from '@/lib/safe-url';
import { cn } from '@/lib/utils';
import { Lotus, LotusDivider, Medallion, Postmark, SectionTitle } from './ornaments';
import styles from './pavilion.module.css';

/** The admin's maps link when set, otherwise a Google Maps search for the venue. */
function mapsHref(wedding: WeddingInfo): string | null {
  if (wedding.venueMapsUrl) return wedding.venueMapsUrl;
  const query = [wedding.venueName, wedding.venueAddress].filter(Boolean).join(', ');
  return query ? `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query }).toString()}` : null;
}

/** "23 · 01 · 2027" */
function dottedDate(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: WEDDING_TIME_ZONE, day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
  return [get('day'), get('month'), get('year')].join(' · ');
}

/** The venue as a postcard: stamp, postmark with the date, address, directions. */
export function Postcard({ wedding }: { wedding: WeddingInfo }) {
  if (!wedding.venueName && !wedding.venueAddress) return null;
  const href = mapsHref(wedding);

  return (
    <section id="venue" aria-labelledby="pavilion-venue" className={cn(styles.section, 'scroll-mt-4')}>
      <div className={styles.column}>
        <SectionTitle id="pavilion-venue" eyebrow="Where we celebrate" lead="The" accent="Venue" />
        <Reveal className={cn(styles.sheet, styles.postcard)}>
          <span aria-hidden="true" className={styles.stamp}>
            <Lotus className="w-9" />
          </span>
          <Postmark label={`${dottedDate(wedding.weddingDate)} · Save the date ·`} className={styles.postmark} />

          <p className={cn(styles.script, 'pt-14 text-[2.3rem]')} aria-hidden="true">
            Venue
          </p>
          {wedding.venueName && <p className={cn(styles.display, 'mt-1 text-[1.75rem] leading-tight [overflow-wrap:anywhere]')}>{wedding.venueName}</p>}
          {wedding.venueAddress && (
            <address className={cn(styles.italic, 'mt-2 whitespace-pre-line text-[1.12rem] leading-snug text-muted-foreground')}>{wedding.venueAddress}</address>
          )}
          <span aria-hidden="true" className={cn(styles.foilRule, 'my-6 block w-16')} />
          <p className={cn(styles.caps, 'leading-loose')}>
            {formatLongDate(wedding.weddingDate)}
            <br />
            {formatTime(wedding.weddingDate)} onwards
          </p>
          {href && (
            <a href={href} target="_blank" rel="noopener noreferrer" className={cn(styles.pill, styles.pillSolid, 'mt-7 w-full')}>
              <MapPin className="size-4" aria-hidden="true" />
              Get directions
            </a>
          )}
        </Reveal>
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

export function PavilionFooter({ wedding, contacts, onDownload, downloading }: FooterProps) {
  const [first, second] = coupleNames(wedding);
  return (
    <footer className={cn(styles.column, 'pt-12 pb-32 text-center')}>
      <LotusDivider className="mb-12" />
      <div aria-hidden="true" className={styles.monogram}>
        <Medallion monogram={`${first.charAt(0)}${second.charAt(0)}`.toUpperCase()} className="size-full" />
      </div>
      <p className={cn(styles.script, 'mt-6 text-[2.2rem]')}>With love,</p>
      <p className={cn(styles.display, 'mt-2 text-[1.9rem] [overflow-wrap:anywhere]')}>
        {first} <span className={styles.ink}>&amp;</span> {second}
      </p>
      <p className={cn(styles.eyebrow, 'mt-3')}>
        <time dateTime={wedding.weddingDate}>{dottedDate(wedding.weddingDate)}</time>
      </p>

      {contacts.length > 0 && (
        <ul className="mt-10 flex flex-wrap justify-center gap-3">
          {contacts.map((contact) => {
            const tel = telHref(contact.phone);
            return (
              tel && (
                <li key={contact.id}>
                  <a href={tel} className={cn(styles.pill, styles.pillLine)}>
                    <Phone className="size-3.5" aria-hidden="true" />
                    Call {contact.name}
                  </a>
                </li>
              )
            );
          })}
        </ul>
      )}

      <button type="button" onClick={onDownload} disabled={downloading} className={cn(styles.pill, styles.pillLine, 'mt-3')}>
        {downloading ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <Download className="size-3.5" aria-hidden="true" />}
        Download invitation card
      </button>
    </footer>
  );
}

/** Round music toggle, bottom-right (only when an uploaded track exists). */
export function PavilionSoundButton({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={playing}
      aria-label="Background music"
      className={cn(
        styles.pill,
        styles.pillSolid,
        'fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 size-12 p-0',
      )}
    >
      {playing ? <Volume2 className="size-5" aria-hidden="true" /> : <VolumeX className="size-5" aria-hidden="true" />}
    </button>
  );
}
