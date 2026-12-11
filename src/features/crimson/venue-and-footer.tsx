'use client';

import { m, useInView, useReducedMotion } from 'framer-motion';
import { Download, Loader2, MapPin, Phone, Volume2, VolumeX } from 'lucide-react';
import { useId, useRef } from 'react';
import type { RsvpContact, WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { WEDDING_TIME_ZONE, formatLongDate, formatTime } from '@/lib/format';
import { telHref } from '@/lib/safe-url';
import { cn } from '@/lib/utils';
import { haptic, Rise, SplitText } from './fx';
import { Divider, SectionTitle, WaxSeal } from './ornaments';
import styles from './crimson.module.css';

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
    <section id="venue" aria-labelledby="crimson-venue" className={cn(styles.section, 'scroll-mt-4')}>
      <div className={cn(styles.column, 'text-center')}>
        <SectionTitle id="crimson-venue" eyebrow="Where we celebrate" lead="The" accent="Venue" />
        <Rise>
          <MapCard />
        </Rise>
        <Rise delay={0.1} className={cn(styles.panel, 'relative mt-5 px-6 py-8')}>
          <p className={cn(styles.script, 'text-[2rem]')} aria-hidden="true">
            Venue
          </p>
          {wedding.venueName && <p className={cn(styles.display, 'mt-1 text-[1.15rem] tracking-[0.1em] [overflow-wrap:anywhere]')}>{wedding.venueName}</p>}
          {wedding.venueAddress && <address className={cn(styles.serifItalic, 'mt-2 whitespace-pre-line text-[1.05rem] text-muted-foreground')}>{wedding.venueAddress}</address>}
          <Divider className="my-5" />
          <p className={cn(styles.caps, 'text-[0.66rem] leading-loose')}>
            {formatLongDate(wedding.weddingDate)}
            <br />
            {formatTime(wedding.weddingDate)} onwards
          </p>
        </Rise>
        {href && (
          <Rise delay={0.15}>
            <a href={href} target="_blank" rel="noopener noreferrer" className={cn(styles.crimsonPill, 'mt-8')} onClick={() => haptic(8)}>
              <MapPin className="size-4" aria-hidden="true" />
              Open in maps
            </a>
          </Rise>
        )}
      </div>
    </section>
  );
}

/**
 * A little illustrated map: when it scrolls into view the pin drops and
 * bounces, rings pulse from it, and a dotted route marches in from the road.
 * Purely decorative — the real directions are the button below.
 */
function MapCard() {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const reduced = useReducedMotion();
  return (
    <div ref={ref} className={cn(styles.mapCard, styles.panel, 'relative overflow-hidden')} data-in={inView || Boolean(reduced)} aria-hidden="true">
      <svg viewBox="0 0 320 190" className="block w-full">
        <defs>
          <linearGradient id={`${id}-land`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'color-mix(in srgb, var(--cr-paper) 92%, var(--cr-leaf))' }} />
            <stop offset="1" style={{ stopColor: 'color-mix(in srgb, var(--cr-paper) 80%, var(--primary-light))' }} />
          </linearGradient>
        </defs>
        <rect width="320" height="190" fill={`url(#${id}-land)`} />
        <path d="M0 120 C 60 100, 90 150, 150 140 C 210 130, 250 170, 320 150 V 190 H 0 Z" style={{ fill: 'var(--cr-sea)' }} opacity="0.85" />
        <path d="M24 30 C 50 18, 90 22, 100 46 C 108 66, 70 78, 42 70 C 18 62, 14 40, 24 30 Z" style={{ fill: 'var(--cr-leaf)' }} opacity="0.3" />
        <path d="M236 22 C 262 14, 300 24, 304 46 C 306 62, 270 72, 246 64 C 226 56, 224 30, 236 22 Z" style={{ fill: 'var(--cr-leaf)' }} opacity="0.3" />
        <g fill="none" stroke="white" strokeWidth="5" strokeLinecap="round" opacity="0.95">
          <path d="M-10 92 C 70 80, 130 100, 190 84 S 290 70, 330 86" />
          <path d="M120 -10 C 126 40, 150 60, 160 96 S 150 150, 170 200" />
          <path d="M210 -10 C 214 30, 230 50, 262 60" strokeWidth="3.5" />
        </g>
        <g style={{ fill: 'var(--card)' }} opacity="0.9">
          <rect x="176" y="106" width="22" height="14" rx="2" />
          <rect x="204" y="100" width="18" height="18" rx="2" />
          <rect x="80" y="104" width="20" height="12" rx="2" />
          <rect x="52" y="86" width="16" height="12" rx="2" />
        </g>
        {/* The route, from the road to the pin */}
        <path d="M24 90 C 70 84, 110 96, 150 90 S 176 84, 188 96" fill="none" style={{ stroke: 'var(--seal)' }} strokeWidth="2.2" strokeLinecap="round" className={styles.route} />

        <g transform="translate(188 98)">
          <ellipse rx="7" ry="2.4" style={{ fill: 'var(--foreground)' }} opacity="0.25" />
          <circle r="10" fill="none" style={{ stroke: 'var(--seal)' }} strokeWidth="1.5" className={styles.pinPulse} />
          <circle r="10" fill="none" style={{ stroke: 'var(--seal)' }} strokeWidth="1" className={styles.pinPulse} />
          <g className={styles.pin}>
            <path d="M0 0 C -9 -10, -13 -16, -13 -22 C -13 -30, -7 -35, 0 -35 C 7 -35, 13 -30, 13 -22 C 13 -16, 9 -10, 0 0 Z" style={{ fill: 'var(--seal)' }} stroke="var(--seal-dark)" strokeWidth="1" />
            <circle cy="-23" r="5" style={{ fill: 'var(--card)' }} />
          </g>
        </g>
      </svg>
    </div>
  );
}

/** "30 . 01 . 2027" */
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

export function CrimsonFooter({ wedding, contacts, onDownload, downloading }: FooterProps) {
  const [first, second] = coupleNames(wedding);
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const stampRef = useRef<HTMLDivElement>(null);
  const stamped = useInView(stampRef, { once: true, margin: '-80px' });
  const reduced = useReducedMotion();

  return (
    <footer className={cn(styles.column, 'pt-16 pb-32 text-center')}>
      <Rise y={10}>
        <p className={styles.eyebrow}>Save the date</p>
      </Rise>
      <p className={cn(styles.display, 'mt-4 text-[clamp(1.9rem,9vw,2.5rem)] tracking-[0.08em]')}>
        <time dateTime={wedding.weddingDate}>
          <SplitText text={dottedDate(wedding.weddingDate)} stagger={0.06} />
        </time>
      </p>
      <Rise delay={0.4} y={12}>
        <p className={cn(styles.script, 'mt-2 text-[1.9rem]')}>{isHomeComing ? 'Coming home, with love.' : 'Sealed with love.'}</p>
      </Rise>

      {/* The wax seal is pressed onto the page: it lands from above, then a ring flashes. */}
      <div ref={stampRef} className={cn(styles.stamp, 'mt-12')} data-in={stamped || Boolean(reduced)} aria-hidden="true">
        <m.div
          initial={reduced ? false : { scale: 2.2, opacity: 0, rotate: -18, y: -24 }}
          animate={stamped ? { scale: 1, opacity: 1, rotate: 0, y: 0 } : undefined}
          transition={{ type: 'spring', stiffness: 260, damping: 15, mass: 0.9 }}
        >
          <WaxSeal className="size-full" />
        </m.div>
        <span className={styles.stampFlash} />
      </div>
      <Rise delay={0.2}>
        <p className={cn(styles.display, 'mt-6 text-[1.1rem] tracking-[0.12em]')}>
          {first} &amp; {second}
        </p>
      </Rise>

      {contacts.length > 0 && (
        <ul className="mt-8 flex flex-wrap justify-center gap-3">
          {contacts.map((contact, index) => {
            const tel = telHref(contact.phone);
            return (
              tel && (
                <Rise as="li" key={contact.id} delay={index * 0.1}>
                  <a href={tel} className={styles.outlinePill} onClick={() => haptic(8)}>
                    <Phone className="size-3.5" aria-hidden="true" />
                    Call {contact.name}
                  </a>
                </Rise>
              )
            );
          })}
        </ul>
      )}

      <button type="button" onClick={onDownload} disabled={downloading} className={cn(styles.outlinePill, 'mt-4')}>
        {downloading ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <Download className="size-3.5" aria-hidden="true" />}
        Download invitation card
      </button>
    </footer>
  );
}

/**
 * Round music toggle, bottom-right (only when an uploaded track exists). The
 * button stays still; while music plays, soft rings ripple out from it.
 */
export function CrimsonSoundButton({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <div className={styles.sound} data-playing={playing}>
      <span aria-hidden="true" className={styles.soundRing} />
      <span aria-hidden="true" className={styles.soundRing} />
      <button type="button" onClick={onToggle} aria-pressed={playing} aria-label="Background music" className={styles.soundButton}>
        {playing ? <Volume2 className="size-5" aria-hidden="true" /> : <VolumeX className="size-5" aria-hidden="true" />}
      </button>
    </div>
  );
}
