'use client';

import { CalendarDays, CalendarHeart, CalendarPlus, ChevronDown, Clock, ExternalLink, HeartHandshake, MapPin } from 'lucide-react';
import { useId, useState, type CSSProperties } from 'react';
import type { WeddingInfo } from '@/domain/invite';
import { useNow } from '@/hooks/use-now';
import { downloadWeddingIcs, googleCalendarUrl, weddingCalendarEvent } from '@/lib/calendar';
import { countdownState, type CountdownParts } from '@/lib/countdown';
import { formatLongDate, formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Corners, Divider, InView, Medallion, OrdinalDate, SectionTitle } from './ornaments';
import styles from './enchanted.module.css';

const UNITS: ReadonlyArray<{ key: keyof CountdownParts; label: string }> = [
  { key: 'days', label: 'Days' },
  { key: 'hours', label: 'Hours' },
  { key: 'minutes', label: 'Minutes' },
  { key: 'seconds', label: 'Seconds' },
];

/** Four frosted tiles; each number drops in afresh when it changes. */
export function Countdown({ wedding }: { wedding: WeddingInfo }) {
  const now = useNow();
  const state = now === null ? null : countdownState(wedding.weddingDate, now);
  if (state?.phase === 'past') return null;
  const occasion = wedding.ceremonyType === 'HOME_COMING' ? 'reception' : 'celebration';

  return (
    <section aria-labelledby="enchanted-countdown" className={styles.section}>
      <SectionTitle id="enchanted-countdown" eyebrow="Counting down">
        {state?.phase === 'today' ? 'Today Is the Day' : 'Counting the Days'}
      </SectionTitle>
      <p className={cn(styles.lede, 'mt-4')}>
        {state?.phase === 'today' ? 'We can’t wait to see you later today' : `Until we welcome you to the ${occasion}`}
      </p>
      {state?.phase !== 'today' && (
        <InView as="ul" className={styles.tiles}>
          {UNITS.map(({ key, label }, index) => {
            const value = state?.phase === 'upcoming' ? state.parts[key] : null;
            const text = value === null ? '––' : String(value).padStart(2, '0');
            return (
              <li key={key} className={styles.tile} style={{ '--i': index } as CSSProperties} aria-hidden={key === 'seconds' ? true : undefined}>
                <Corners />
                <span key={text} className={styles.tileValue}>
                  {text}
                </span>
                <span className={styles.tileLabel}>{label}</span>
              </li>
            );
          })}
        </InView>
      )}
      <p className="sr-only">Counting down to {formatLongDate(wedding.weddingDate)}</p>
    </section>
  );
}

/**
 * "Join us": the occasion on one card (date, time, place sliding in line by
 * line), the order of the day when the couple has entered one, and a "Save
 * the date" drawer that opens onto the calendar buttons.
 */
export function Celebration({ wedding }: { wedding: WeddingInfo }) {
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const title = isHomeComing ? 'Homecoming Reception' : 'Wedding Ceremony';
  const occasion = isHomeComing ? 'reception' : 'wedding';
  const googleUrl = googleCalendarUrl(weddingCalendarEvent(wedding));
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const venue = [wedding.venueName, wedding.venueAddress?.split('\n').at(-1)].filter(Boolean).join(', ');

  return (
    <section id="day" aria-labelledby="enchanted-day" className={styles.section}>
      <SectionTitle id="enchanted-day" eyebrow="Join us">
        {title}
      </SectionTitle>

      <InView className={cn(styles.card, styles.cardRise, 'mt-10 px-6 pt-9 pb-8 text-center')}>
        <Corners />
        <Medallion className={styles.medallionPop}>
          <HeartHandshake className="size-7" />
        </Medallion>
        <p className={cn(styles.cardTitle, 'mt-5')}>{title}</p>
        <Divider className="mt-4" />
        <ul className={styles.facts}>
          <li style={{ '--i': 0 } as CSSProperties}>
            <CalendarDays className="size-[1.1rem] shrink-0" aria-hidden="true" />
            <OrdinalDate iso={wedding.weddingDate} />
          </li>
          <li style={{ '--i': 1 } as CSSProperties}>
            <Clock className="size-[1.1rem] shrink-0" aria-hidden="true" />
            <span>{formatTime(wedding.weddingDate)} onwards</span>
          </li>
          {venue && (
            <li style={{ '--i': 2 } as CSSProperties}>
              <MapPin className="size-[1.1rem] shrink-0" aria-hidden="true" />
              <span className="min-w-0 [overflow-wrap:anywhere]">{venue}</span>
            </li>
          )}
        </ul>
      </InView>

      {wedding.timeline.length > 0 && (
        <InView className={cn(styles.card, styles.cardRise, 'mt-6 px-6 pt-8 pb-7')}>
          <Corners />
          <h3 className={cn(styles.cardTitle, 'text-center text-[1.5rem]')}>Order of the Day</h3>
          <ol className={styles.programme}>
            {wedding.timeline.map((event, index) => (
              <li key={`${event.time}-${index}`} style={{ '--i': index } as CSSProperties}>
                <span className={styles.programmeTime}>{event.time}</span>
                <span aria-hidden="true" className={styles.programmeDot} />
                <span className="min-w-0">
                  <span className={styles.programmeTitle}>{event.title}</span>
                  {event.description && <span className={cn(styles.note, 'mt-0.5')}>{event.description}</span>}
                </span>
              </li>
            ))}
          </ol>
        </InView>
      )}

      <div className={cn(styles.card, styles.saveDate, 'mt-6')} data-open={open}>
        <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((value) => !value)} className={styles.saveDateToggle}>
          <Medallion className={styles.medallionSmall}>
            <CalendarHeart className="size-5" />
          </Medallion>
          <span className="min-w-0 flex-1 text-left">
            <span className={styles.saveDateTitle}>Save the Date</span>
            <span className={styles.note}>Add the {occasion} to your calendar</span>
          </span>
          <ChevronDown className={cn(styles.saveDateChevron, 'size-5 shrink-0')} aria-hidden="true" />
        </button>
        <div id={panelId} className={styles.saveDatePanel} inert={!open}>
          <div className="min-h-0 overflow-hidden">
            <div className="grid gap-3 px-5 pb-5 min-[400px]:grid-cols-2">
              {googleUrl && (
                <a href={googleUrl} target="_blank" rel="noopener noreferrer" className={styles.quiet}>
                  <ExternalLink className="size-4" aria-hidden="true" />
                  Google Calendar
                </a>
              )}
              <button type="button" onClick={() => downloadWeddingIcs(wedding)} className={styles.quiet}>
                <CalendarPlus className="size-4" aria-hidden="true" />
                Apple / Outlook
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
