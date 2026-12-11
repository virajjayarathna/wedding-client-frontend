'use client';

import { useInView, useReducedMotion } from 'framer-motion';
import { CalendarPlus, ExternalLink } from 'lucide-react';
import { useRef, type CSSProperties, type PointerEvent } from 'react';
import type { TimelineEvent, WeddingInfo } from '@/domain/invite';
import { useNow } from '@/hooks/use-now';
import { downloadWeddingIcs, googleCalendarUrl, weddingCalendarEvent } from '@/lib/calendar';
import { countdownState, type CountdownParts } from '@/lib/countdown';
import { formatLongDate, formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { FairyLights, SectionTitle } from './ornaments';
import styles from './snowglobe.module.css';

const UNITS: ReadonlyArray<{ key: keyof CountdownParts; label: string }> = [
  { key: 'days', label: 'days' },
  { key: 'hours', label: 'hours' },
  { key: 'minutes', label: 'mins' },
  { key: 'seconds', label: 'secs' },
];

/** Four glass baubles under a string of lights. A poke sets one swinging. */
export function Countdown({ weddingDate }: { weddingDate: string }) {
  const now = useNow();
  const reduced = useReducedMotion();
  const state = now === null ? null : countdownState(weddingDate, now);
  if (state?.phase === 'past') return null;

  const poke = (event: PointerEvent<HTMLElement>) => {
    if (reduced) return;
    event.currentTarget.animate?.(
      [0, 14, -11, 8, -5, 3, 0].map((turn) => ({ transform: `rotate(${turn}deg)` })),
      { duration: 1700, easing: 'ease-in-out' },
    );
  };

  return (
    <section aria-labelledby="snowglobe-countdown" className={cn(styles.section, 'pt-4')}>
      <FairyLights />
      <div className={cn(styles.column, 'mt-8 text-center')}>
        <SectionTitle id="snowglobe-countdown" flake={false}>
          {state?.phase === 'today' ? 'Today is the day' : 'Until we gather'}
        </SectionTitle>
        {state?.phase !== 'today' && (
          <dl className={styles.baubles} aria-label={`Counting down to ${formatLongDate(weddingDate)}`}>
            {UNITS.map(({ key, label }, index) => {
              const value = state?.phase === 'upcoming' ? state.parts[key] : null;
              return (
                <div key={key} className={styles.bauble} data-accent={index === 2} style={{ '--i': index } as CSSProperties} onPointerDown={poke}>
                  <dt className={styles.baubleUnit}>{label}</dt>
                  <dd className={styles.baubleBall} aria-hidden={key === 'seconds' ? true : undefined}>
                    {value === null ? '––' : String(value).padStart(2, '0')}
                  </dd>
                </div>
              );
            })}
          </dl>
        )}
      </div>
    </section>
  );
}

/** The day's events down one strand of lights; each bulb comes on as it scrolls in. */
export function TheDay({ wedding }: { wedding: WeddingInfo }) {
  // No timeline entered yet: the ceremony itself is the one event.
  const events: TimelineEvent[] =
    wedding.timeline.length > 0
      ? wedding.timeline
      : [{ time: formatTime(wedding.weddingDate), title: wedding.ceremonyType === 'HOME_COMING' ? 'Homecoming' : 'Ceremony', description: wedding.venueName ?? undefined }];
  const googleUrl = googleCalendarUrl(weddingCalendarEvent(wedding));

  return (
    <section id="day" aria-labelledby="snowglobe-day" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="snowglobe-day">The celebration</SectionTitle>
        <ol className={styles.strand}>
          {events.map((event, index) => (
            <Stop key={`${event.time}-${index}`} event={event} />
          ))}
        </ol>
        <div className="mt-8 grid gap-3 min-[420px]:grid-cols-2">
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
    </section>
  );
}

function Stop({ event }: { event: TimelineEvent }) {
  const ref = useRef<HTMLLIElement>(null);
  const lit = useInView(ref, { once: true, margin: '0px 0px -30% 0px' });
  return (
    <li ref={ref} data-lit={lit} className={styles.stop}>
      <p className={styles.stopTime}>{event.time}</p>
      <span aria-hidden="true" className={styles.stopBulb} />
      <div className="min-w-0 pb-9">
        <h3 className={styles.stopTitle}>{event.title}</h3>
        {event.description && <p className="mt-1.5 leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{event.description}</p>}
      </div>
    </li>
  );
}
