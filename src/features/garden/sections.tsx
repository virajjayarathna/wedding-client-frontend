'use client';

import { useReducedMotion } from 'framer-motion';
import { CalendarPlus, ChevronLeft, ChevronRight, MessageCircle, Navigation, Phone } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { GuestDetails, RsvpContact, TimelineEvent, WeddingInfo } from '@/domain/invite';
import { coupleNames, parentsLine } from '@/domain/invite-model';
import { MediaImage } from '@/components/media/media-image';
import { Reveal } from '@/components/layout/reveal';
import { Button } from '@/components/ui/button';
import { useNow } from '@/hooks/use-now';
import { downloadWeddingIcs, googleCalendarUrl, weddingCalendarEvent } from '@/lib/calendar';
import { countdownState, type CountdownParts } from '@/lib/countdown';
import { formatDate, formatLongDate, formatTime, isPast } from '@/lib/format';
import { telHref, whatsAppHref } from '@/lib/safe-url';
import { cn } from '@/lib/utils';
import { GARDEN_ART_SIZES, namesSizeClass } from './names';
import styles from './garden-invitation.module.css';

/** Same file as the opening (garden-welcome.tsx), so the hand-off reuses what is already loaded. */
const GARDEN_ART_SRC = '/templates/garden/garden-arch.webp';

function Section({
  id,
  titleId,
  title,
  band = false,
  children,
  className,
}: {
  id?: string;
  titleId: string;
  title: string;
  band?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={titleId} className={cn(styles.section, band && styles.band, id && 'scroll-mt-4', className)}>
      <div className={styles.inner}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

/**
 * The painting, framed as the opening leaves it, with the couple's names at
 * its foot. On a phone it is the first screen; from 768px it stays pinned on
 * the left while the invitation scrolls beside it.
 */
export function GardenPicture({ names }: { names: [string, string] }) {
  const [first, second] = names;
  return (
    <section aria-labelledby="garden-names" className={styles.picture}>
      <div className={styles.art}>
        <Image
          src={GARDEN_ART_SRC}
          alt={`Painting of ${first} and ${second} under a floral arch in a garden, with tea hills behind`}
          fill
          preload
          fetchPriority="high"
          sizes={GARDEN_ART_SIZES}
          className={styles.artImage}
        />
      </div>
      <div aria-hidden="true" className={styles.shade} />
      <h1 id="garden-names" className={cn(styles.names, 'display-script text-scrim-ink', namesSizeClass(names))}>
        <span>{first}</span> <span className="font-heading text-[0.5em] italic text-scrim-ink/85">&amp;</span> <span>{second}</span>
      </h1>
    </section>
  );
}

/**
 * The printed card in its traditional form, cut as an arch: both families
 * request the honour of the guest's presence. A homecoming is hosted from the
 * groom's side, so his family leads and the line reads "son & daughter".
 */
export function ArchCard({ wedding, guestName }: { wedding: WeddingInfo; guestName: string }) {
  const [first, second] = coupleNames(wedding);
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const fathers = (isHomeComing ? [wedding.groomFatherName, wedding.brideFatherName] : [wedding.brideFatherName, wedding.groomFatherName]).filter(
    (name): name is string => Boolean(name),
  );
  const monogram = `${first.charAt(0)}${second.charAt(0)}`.toUpperCase();

  return (
    <section id="invitation" aria-label="Your invitation" className={styles.section}>
      <div className={styles.inner}>
        <article className={styles.card}>
          <div className="mb-8 flex justify-center">
            {wedding.pdfLogoUrl ? (
              <div className="relative h-20 w-36">
                <MediaImage src={wedding.pdfLogoUrl} alt="" fill sizes="144px" className="object-contain" />
              </div>
            ) : (
              <div aria-hidden="true" className="flex size-16 items-center justify-center rounded-full border border-ornament/60 font-heading text-xl text-primary-ink">
                {monogram}
              </div>
            )}
          </div>

          {fathers.length > 0 && (
            <p className="font-heading text-lg leading-relaxed text-foreground">
              {fathers.map((name, index) => (
                <span key={name} className="block">
                  {index > 0 && <span className="my-1 block text-base text-muted-foreground">together with</span>}
                  {parentsLine(name)}
                </span>
              ))}
            </p>
          )}

          <p className="mt-7 text-base text-muted-foreground">request the honour of the presence of</p>
          <p className="mx-auto mt-4 max-w-sm border-y border-ornament/50 py-4 font-heading text-[clamp(1.6rem,6.5vw,2.25rem)] leading-tight text-foreground [overflow-wrap:break-word]">
            {guestName}
          </p>
          <p className="mt-5 text-base text-muted-foreground">
            {isHomeComing ? 'to celebrate the homecoming of their son & daughter' : 'to celebrate the wedding of their daughter & son'}
          </p>
          <p
            className={cn(
              'mt-4 display-script text-foreground [overflow-wrap:break-word]',
              first.length + second.length > 26 ? 'text-[clamp(2rem,8vw,2.75rem)]' : 'text-[clamp(2.75rem,12vw,4rem)]',
            )}
          >
            {first} <span className="text-[0.6em] text-primary-ink">&amp;</span> {second}
          </p>

          <dl className={styles.cardFacts}>
            <div>
              <dt className="text-sm text-muted-foreground">Date</dt>
              <dd className="mt-1 font-heading text-[clamp(1.4rem,5.5vw,1.9rem)] leading-tight text-foreground">{formatLongDate(wedding.weddingDate)}</dd>
            </div>
            <div className="pr-3">
              <dt className="text-sm text-muted-foreground">Time</dt>
              <dd className="mt-1 font-heading text-lg text-foreground">{formatTime(wedding.weddingDate)}</dd>
            </div>
            <div className="pl-3">
              <dt className="text-sm text-muted-foreground">Venue</dt>
              <dd className="mt-1 font-heading text-lg text-foreground [overflow-wrap:break-word]">{wedding.venueName ?? 'To be announced'}</dd>
            </div>
          </dl>
        </article>
      </div>
    </section>
  );
}

const UNITS: ReadonlyArray<{ key: keyof CountdownParts; label: string }> = [
  { key: 'days', label: 'Days' },
  { key: 'hours', label: 'Hours' },
  { key: 'minutes', label: 'Minutes' },
  { key: 'seconds', label: 'Seconds' },
];

/** The time that is left, as four numbers. Gone once the day has passed. */
export function Countdown({ weddingDate }: { weddingDate: string }) {
  const now = useNow();
  const state = now === null ? null : countdownState(weddingDate, now);
  if (state?.phase === 'past') return null;

  return (
    <Section titleId="garden-countdown" title={state?.phase === 'today' ? 'Today is the day' : 'Counting down'} band>
      {state?.phase !== 'today' && (
        <dl className={styles.count}>
          {UNITS.map(({ key, label }) => {
            const value = state?.phase === 'upcoming' ? state.parts[key] : null;
            return (
              <div key={key}>
                <dt className="mt-2 text-sm text-muted-foreground">{label}</dt>
                <dd
                  className="font-heading text-[clamp(2.25rem,11vw,3.75rem)] leading-none tabular-nums text-foreground md:text-[clamp(2rem,3.6vw,3.5rem)]"
                  aria-hidden={key === 'seconds' ? true : undefined}
                >
                  {value === null ? '–' : String(value).padStart(2, '0')}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </Section>
  );
}

/** The couple's own words beside their portrait, set in an arch. Plain text, never HTML. */
export function Story({ story, photoUrl, names }: { story: string; photoUrl: string | null; names: [string, string] }) {
  const paragraphs = story
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  if (paragraphs.length === 0) return null;

  return (
    <Section titleId="garden-story" title="How it began">
      {photoUrl && (
        <Reveal className={cn(styles.window, 'mb-10 w-[min(100%,20rem)]')}>
          <MediaImage src={photoUrl} alt={`${names[0]} and ${names[1]}`} fill sizes="20rem" className="object-cover" />
        </Reveal>
      )}
      <div className="max-w-[38rem] space-y-6 text-[1.125rem] leading-[1.8] text-foreground">
        {paragraphs.map((paragraph, index) => (
          <p
            key={index}
            className={
              index === 0
                ? 'first-letter:float-left first-letter:mr-3 first-letter:font-heading first-letter:text-[4rem] first-letter:leading-[0.8] first-letter:text-primary-ink'
                : undefined
            }
          >
            {paragraph}
          </p>
        ))}
      </div>
    </Section>
  );
}

/**
 * The couple's photos as a row of arches: swipe, or step with the buttons.
 * Nothing moves by itself.
 */
export function Photographs({ images, names }: { images: string[]; names: [string, string] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const slides = Array.from(track.children) as HTMLElement[];
        const start = track.scrollLeft + (slides.at(0)?.offsetLeft ?? 0);
        let nearest = 0;
        let best = Infinity;
        slides.forEach((slide, index) => {
          const distance = Math.abs(slide.offsetLeft - start);
          if (distance < best) {
            best = distance;
            nearest = index;
          }
        });
        // At the very end the last slides cannot reach the start edge.
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) nearest = slides.length - 1;
        setActive(nearest);
      });
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener('scroll', onScroll);
    };
  }, []);

  if (images.length === 0) return null;

  const goTo = (index: number) => {
    const track = trackRef.current;
    const slide = track?.children.item(index) as HTMLElement | null | undefined;
    const first = track?.children.item(0) as HTMLElement | null | undefined;
    if (!track || !slide || !first) return;
    track.scrollTo({ left: slide.offsetLeft - first.offsetLeft, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section aria-labelledby="garden-photos" className={cn(styles.section, styles.bleed)}>
      <div className={cn(styles.inner, 'px-[var(--gd-gutter)] md:px-[clamp(2.5rem,6vw,6rem)]')}>
        <h2 id="garden-photos" className={styles.title}>
          Photographs
        </h2>
      </div>
      <div
        ref={trackRef}
        className={styles.track}
        role="region"
        aria-roledescription="carousel"
        aria-label={`Photos of ${names[0]} and ${names[1]}`}
        tabIndex={0}
      >
        {images.map((src, index) => (
          <figure key={`${src}-${index}`} className={styles.slide} aria-roledescription="slide" aria-label={`${index + 1} of ${images.length}`}>
            <div className={styles.window}>
              <MediaImage src={src} alt={`${names[0]} and ${names[1]}, photo ${index + 1}`} fill sizes="(min-width: 768px) 22rem, 74vw" className="object-cover" />
            </div>
          </figure>
        ))}
      </div>
      {images.length > 1 && (
        <div className={cn(styles.inner, 'mt-6 flex items-center justify-between px-[var(--gd-gutter)] md:px-[clamp(2.5rem,6vw,6rem)]')}>
          <p aria-live="polite" className="text-base tabular-nums text-muted-foreground">
            {active + 1} of {images.length}
          </p>
          <div className="flex gap-3">
            <Button type="button" variant="outline" size="icon-lg" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous photo">
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-lg"
              onClick={() => goTo(active + 1)}
              disabled={active === images.length - 1}
              aria-label="Next photo"
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

/** Order of the day: the times on the left, each stop hung from one hairline path. */
export function OrderOfDay({ timeline }: { timeline: TimelineEvent[] }) {
  if (timeline.length === 0) return null;
  return (
    <Section titleId="garden-day" title="Order of the day" band>
      <ol>
        {timeline.map((event, index) => (
          <li key={`${event.time}-${index}`} className={styles.stop}>
            <p className="font-heading text-lg leading-snug tabular-nums text-primary-ink">{event.time}</p>
            <div>
              <p className="font-heading text-xl leading-snug text-foreground">{event.title}</p>
              {event.description && <p className="mt-1 text-base text-muted-foreground">{event.description}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/** Where and when, the section a guest comes back to on the day. `#venue` is the action bar's target. */
export function Venue({ wedding }: { wedding: WeddingInfo }) {
  const googleUrl = googleCalendarUrl(weddingCalendarEvent(wedding));
  return (
    <Section id="venue" titleId="garden-venue" title="The celebration">
      <p className="font-heading text-[clamp(1.6rem,6vw,2.1rem)] leading-tight text-foreground [overflow-wrap:break-word]">
        {wedding.venueName ?? 'Venue to be announced'}
      </p>
      {wedding.venueAddress && <address className="mt-2 whitespace-pre-line text-lg not-italic text-muted-foreground">{wedding.venueAddress}</address>}
      <p className="mt-6 border-t border-ornament/50 pt-6 text-lg text-foreground">
        <time dateTime={wedding.weddingDate}>{formatLongDate(wedding.weddingDate)}</time>
        <span className="block text-muted-foreground">{formatTime(wedding.weddingDate)} onwards</span>
      </p>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {wedding.venueMapsUrl && (
          <Button asChild>
            <a href={wedding.venueMapsUrl} target="_blank" rel="noopener noreferrer">
              <Navigation aria-hidden="true" />
              Get directions
            </a>
          </Button>
        )}
        {googleUrl && (
          <Button asChild variant="outline">
            <a href={googleUrl} target="_blank" rel="noopener noreferrer">
              <CalendarPlus aria-hidden="true" />
              Google Calendar
            </a>
          </Button>
        )}
        <Button variant="outline" onClick={() => downloadWeddingIcs(wedding)}>
          <CalendarPlus aria-hidden="true" />
          Apple / Outlook
        </Button>
      </div>
    </Section>
  );
}

function replyCopy(guest: GuestDetails): { title: string; body: string; answered: boolean } {
  if (guest.rsvpStatus === 'ATTENDING') {
    const count = guest.attendingCount ?? 1;
    return { answered: true, title: 'You’re attending', body: count > 1 ? `We’ve saved ${count} seats for your party.` : 'We’ve saved a seat for you.' };
  }
  if (guest.rsvpStatus === 'DECLINING') {
    return { answered: true, title: 'You’ve declined', body: 'You’ll be missed. You can still change your answer.' };
  }
  return { answered: false, title: 'We hope you can join us', body: 'Please let us know if you’ll be there.' };
}

/** Where the guest stands, and the one action. `#rsvp` is the action bar's target too. */
export function Reply({ wedding, guest, onRespond }: { wedding: WeddingInfo; guest: GuestDetails; onRespond: () => void }) {
  const closed = isPast(wedding.rsvpDeadline);
  const { answered, title, body } = replyCopy(guest);
  return (
    <Section id="rsvp" titleId="rsvp-title" title="Kindly respond" band>
      <p className="font-heading text-[clamp(1.6rem,6vw,2.25rem)] leading-[1.15] text-foreground" aria-live="polite">
        {title}
      </p>
      <p className="mt-4 text-lg text-muted-foreground">{body}</p>
      {wedding.rsvpDeadline && (
        <p className="mt-1 text-base text-muted-foreground">{closed ? 'Responses closed' : `Please reply by ${formatDate(wedding.rsvpDeadline)}`}</p>
      )}
      {!closed && (
        <Button size="lg" className="mt-9 w-full sm:w-auto sm:min-w-56" onClick={onRespond} variant={answered ? 'outline' : 'default'}>
          {answered ? 'Change my response' : 'Respond now'}
        </Button>
      )}
    </Section>
  );
}

/** The (at most two) family contacts the admin assigned to this guest. */
export function Contacts({ contacts }: { contacts: RsvpContact[] }) {
  if (contacts.length === 0) return null;
  return (
    <Section titleId="garden-contacts" title="Get in touch">
      <p className="-mt-6 mb-8 text-lg text-muted-foreground">For anything about the day, please reach out to</p>
      <ul className="border-t border-border">
        {contacts.map((contact) => {
          const tel = telHref(contact.phone);
          const whatsApp = whatsAppHref(contact.phone);
          return (
            <li key={contact.id} className="flex flex-col gap-4 border-b border-border py-6">
              <div>
                <p className="font-heading text-2xl text-foreground [overflow-wrap:break-word]">{contact.name}</p>
                <p className="mt-1 text-lg tabular-nums text-muted-foreground">{contact.phone}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:flex">
                {tel && (
                  <Button asChild variant="outline" size="sm">
                    <a href={tel} aria-label={`Call ${contact.name}`}>
                      <Phone aria-hidden="true" />
                      Call
                    </a>
                  </Button>
                )}
                {whatsApp && (
                  <Button asChild variant="outline" size="sm">
                    <a href={whatsApp} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${contact.name}`}>
                      <MessageCircle aria-hidden="true" />
                      WhatsApp
                    </a>
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/** A letter's close. On a phone the couple return in a small arch cut from the painting. */
export function Closing({ names }: { names: [string, string] }) {
  const [first, second] = names;
  return (
    <footer className={cn(styles.section, styles.band, styles.footer)}>
      <div className={styles.inner}>
        <div aria-hidden="true" className={cn(styles.window, styles.closing, 'mb-10')}>
          <Image src={GARDEN_ART_SRC} alt="" fill sizes={GARDEN_ART_SIZES} className="object-cover" />
        </div>
        <p className="text-lg text-muted-foreground">With love</p>
        <p className="mt-2 display-script text-[clamp(3rem,13vw,4.5rem)] text-foreground [overflow-wrap:break-word] md:text-[clamp(2.75rem,4.4vw,4.25rem)]">
          {first} <span className="text-[0.6em] text-primary-ink">&amp;</span> {second}
        </p>
      </div>
    </footer>
  );
}
