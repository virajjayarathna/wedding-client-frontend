'use client';

import { Download, Loader2, MapPin, Phone, Volume2, VolumeX } from 'lucide-react';
import type { RsvpContact, WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { Reveal } from '@/components/layout/reveal';
import { WEDDING_TIME_ZONE, formatLongDate, formatTime } from '@/lib/format';
import { telHref } from '@/lib/safe-url';
import { cn } from '@/lib/utils';
import { Divider, SectionTitle } from './ornaments';
import styles from './heirloom.module.css';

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
    <section id="venue" aria-labelledby="heirloom-venue" className={cn(styles.section, 'scroll-mt-4')}>
      <div className={cn(styles.column, 'text-center')}>
        <SectionTitle id="heirloom-venue" eyebrow="Where we celebrate" lead="The" accent="Venue" />
        <Reveal className={cn(styles.panel, 'px-6 py-9')}>
          <span className={cn(styles.node, 'mx-auto flex size-12 items-center justify-center rounded-full')}>
            <MapPin className="size-5" aria-hidden="true" />
          </span>
          <p className={cn(styles.script, 'mt-4 text-[2rem]')} aria-hidden="true">
            Venue
          </p>
          {wedding.venueName && <p className={cn(styles.display, 'mt-1 text-[1.15rem] tracking-[0.1em] [overflow-wrap:anywhere]')}>{wedding.venueName}</p>}
          {wedding.venueAddress && (
            <address className={cn(styles.serifItalic, 'mt-2 whitespace-pre-line text-[1.05rem] text-muted-foreground')}>{wedding.venueAddress}</address>
          )}
          <Divider className="my-5" />
          <p className={cn(styles.caps, 'text-[0.66rem] leading-loose')}>
            {formatLongDate(wedding.weddingDate)}
            <br />
            {formatTime(wedding.weddingDate)} onwards
          </p>
        </Reveal>
        {href && (
          <a href={href} target="_blank" rel="noopener noreferrer" className={cn(styles.darkPill, 'mt-8')}>
            <MapPin className="size-4" aria-hidden="true" />
            Open in maps
          </a>
        )}
      </div>
    </section>
  );
}

/** "23 . 01 . 2027" */
function dottedDate(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: WEDDING_TIME_ZONE, day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
  return [get('day'), get('month'), get('year')].join(' . ');
}

interface FooterProps {
  wedding: WeddingInfo;
  contacts: RsvpContact[];
  onDownload: () => void;
  downloading: boolean;
}

export function HeirloomFooter({ wedding, contacts, onDownload, downloading }: FooterProps) {
  const [first, second] = coupleNames(wedding);
  return (
    <footer className={cn(styles.column, 'pt-16 pb-32 text-center')}>
      <p className={styles.eyebrow}>Save the date</p>
      <p className={cn(styles.display, 'mt-4 text-[clamp(1.9rem,9vw,2.5rem)] tracking-[0.08em]')}>
        <time dateTime={wedding.weddingDate}>{dottedDate(wedding.weddingDate)}</time>
      </p>
      <p className={cn(styles.script, 'mt-2 text-[1.9rem]')}>Sealed with love.</p>

      <p className={cn(styles.display, styles.accent, 'mt-10 text-[2rem]')} aria-hidden="true">
        {first.charAt(0)}
        <span className={cn(styles.script, 'mx-0.5 text-[1.7rem]')}>&amp;</span>
        {second.charAt(0)}
      </p>
      <p className={cn(styles.display, 'mt-1 text-[1.1rem] tracking-[0.12em]')}>
        {first} &amp; {second}
      </p>

      {contacts.length > 0 && (
        <ul className="mt-8 flex flex-wrap justify-center gap-3">
          {contacts.map((contact) => {
            const tel = telHref(contact.phone);
            return (
              tel && (
                <li key={contact.id}>
                  <a href={tel} className={styles.outlinePill}>
                    <Phone className="size-3.5" aria-hidden="true" />
                    Call {contact.name}
                  </a>
                </li>
              )
            );
          })}
        </ul>
      )}

      <button type="button" onClick={onDownload} disabled={downloading} className={cn(styles.outlinePill, 'mt-4 cursor-pointer')}>
        {downloading ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <Download className="size-3.5" aria-hidden="true" />}
        Download invitation card
      </button>
    </footer>
  );
}

/** Round music toggle, bottom-right (only when an uploaded track exists). */
export function SoundButton({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <button type="button" onClick={onToggle} aria-pressed={playing} aria-label="Background music" className={styles.soundButton}>
      {playing ? <Volume2 className="size-5" aria-hidden="true" /> : <VolumeX className="size-5" aria-hidden="true" />}
    </button>
  );
}
