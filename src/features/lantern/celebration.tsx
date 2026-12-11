'use client';

import { useInView } from 'framer-motion';
import { CalendarPlus, ExternalLink } from 'lucide-react';
import { useRef, type CSSProperties } from 'react';
import type { TimelineEvent, WeddingInfo } from '@/domain/invite';
import { useNow } from '@/hooks/use-now';
import { downloadWeddingIcs, googleCalendarUrl, weddingCalendarEvent } from '@/lib/calendar';
import { countdownState, type CountdownParts } from '@/lib/countdown';
import { formatLongDate, formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Fireflies, Lantern } from './ornaments';
import styles from './lantern.module.css';

/**
 * Nightfall. The page's background goes through sunset into dusk; four
 * lanterns hang in the sky holding the countdown, and below them each event
 * of the day hangs on one cord and lights as it scrolls into view.
 */
export function Celebration({ wedding }: { wedding: WeddingInfo }) {
  // No timeline entered yet: the ceremony itself is the one event.
  const events: TimelineEvent[] =
    wedding.timeline.length > 0
      ? wedding.timeline
      : [{ time: formatTime(wedding.weddingDate), title: wedding.ceremonyType === 'HOME_COMING' ? 'Homecoming' : 'Ceremony', description: wedding.venueName ?? undefined }];
  const googleUrl = googleCalendarUrl(weddingCalendarEvent(wedding));

  return (
    <section aria-labelledby="lantern-day" className={styles.dusk}>
      <Fireflies />
      <Countdown weddingDate={wedding.weddingDate} />
      <div className={cn(styles.column, 'relative')}>
        <h2 id="lantern-day" className={cn(styles.display, 'text-[clamp(2.4rem,11vw,3.1rem)] text-inherit')}>
          The celebration
        </h2>
        <p className="mt-2">{formatLongDate(wedding.weddingDate)}</p>

        <ol className={styles.cordList}>
          {events.map((event, index) => (
            <Stop key={`${event.time}-${index}`} event={event} />
          ))}
        </ol>

        <div className="mt-12 grid gap-3 min-[400px]:grid-cols-2">
          {googleUrl && (
            <a href={googleUrl} target="_blank" rel="noopener noreferrer" className={styles.duskButton}>
              <ExternalLink className="size-4" aria-hidden="true" />
              Google Calendar
            </a>
          )}
          <button type="button" onClick={() => downloadWeddingIcs(wedding)} className={styles.duskButton}>
            <CalendarPlus className="size-4" aria-hidden="true" />
            Apple / Outlook
          </button>
        </div>
      </div>
      {/* The far bank of the lake: dusk ends on a line of hills in the page colour. */}
      <svg aria-hidden="true" viewBox="0 0 400 60" preserveAspectRatio="none" className={styles.hills}>
        <path d="M0 34 C 60 8, 110 44, 170 26 S 290 6, 330 30 S 380 22, 400 16 V 61 H 0 Z" style={{ fill: 'var(--background)' }} />
      </svg>
    </section>
  );
}

function Stop({ event }: { event: TimelineEvent }) {
  const ref = useRef<HTMLLIElement>(null);
  const lit = useInView(ref, { once: true, margin: '0px 0px -30% 0px' });
  return (
    <li ref={ref} data-lit={lit} className={styles.stop}>
      <Lantern className={styles.stopLantern} />
      <div className="relative min-w-0 pt-2">
        <p className={cn(styles.display, styles.warm, 'text-[1.6rem]')}>{event.time}</p>
        <h3 className="mt-1 font-sans text-[1.0625rem] font-semibold tracking-normal text-inherit [overflow-wrap:anywhere]">{event.title}</h3>
        {event.description && <p className={cn(styles.duskMuted, 'mt-1 leading-relaxed [overflow-wrap:anywhere]')}>{event.description}</p>}
      </div>
    </li>
  );
}

const UNITS: ReadonlyArray<{ key: keyof CountdownParts; label: string }> = [
  { key: 'days', label: 'days' },
  { key: 'hours', label: 'hours' },
  { key: 'minutes', label: 'mins' },
  { key: 'seconds', label: 'secs' },
];

function Countdown({ weddingDate }: { weddingDate: string }) {
  const now = useNow();
  const state = now === null ? null : countdownState(weddingDate, now);
  // Past: keep the sunset, so the title below still lands on full dusk.
  if (state?.phase === 'past') return <div className={styles.sky} aria-hidden="true" />;
  if (state?.phase === 'today') {
    return (
      <div data-lit="true" className={cn(styles.sky, 'flex flex-col items-center')}>
        <span aria-hidden="true" className={cn(styles.cord, 'h-24')} />
        <Lantern className="h-40" />
        <p className={cn(styles.display, styles.warm, 'mt-2 text-[1.6rem]')}>Today is the day</p>
      </div>
    );
  }
  return (
    <dl className={cn(styles.sky, styles.countdown)} aria-label={`Counting down to ${formatLongDate(weddingDate)}`}>
      {UNITS.map(({ key, label }, index) => {
        const value = state?.phase === 'upcoming' ? state.parts[key] : null;
        return (
          <div key={key} data-lit="true" className={styles.hanging} style={{ '--i': index } as CSSProperties}>
            <dt className={styles.unit}>{label}</dt>
            <dd className={styles.number} aria-hidden={key === 'seconds' ? true : undefined}>
              {value === null ? '––' : String(value).padStart(2, '0')}
            </dd>
            <dd aria-hidden="true" className={styles.hangingArt}>
              <span className={styles.halo} />
              <Lantern candle={false} className="relative w-full" />
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
