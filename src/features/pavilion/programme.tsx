'use client';

import { CalendarPlus, ExternalLink } from 'lucide-react';
import type { TimelineEvent, WeddingInfo } from '@/domain/invite';
import { Reveal } from '@/components/layout/reveal';
import { downloadWeddingIcs, googleCalendarUrl, weddingCalendarEvent } from '@/lib/calendar';
import { formatLongDate, formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { SectionTitle } from './ornaments';
import styles from './pavilion.module.css';

/**
 * The day as a printed programme card: time, dotted leader, event — the
 * way an order of service is set — then two calendar buttons beneath.
 */
export function Programme({ wedding }: { wedding: WeddingInfo }) {
  // No timeline entered yet: the ceremony itself is the one event.
  const events: TimelineEvent[] =
    wedding.timeline.length > 0
      ? wedding.timeline
      : [{ time: formatTime(wedding.weddingDate), title: wedding.ceremonyType === 'HOME_COMING' ? 'Homecoming' : 'Ceremony', description: wedding.venueName ?? undefined }];
  const googleUrl = googleCalendarUrl(weddingCalendarEvent(wedding));

  return (
    <section aria-labelledby="pavilion-day" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="pavilion-day" eyebrow={formatLongDate(wedding.weddingDate)} lead="Order of" accent="the Day" />

        <Reveal className={cn(styles.sheet, 'px-6 pt-10 pb-8')}>
          <ol className="space-y-7">
            {events.map((event, index) => (
              <li key={`${event.time}-${index}`}>
                <div className="flex items-baseline gap-3">
                  <span className={cn(styles.display, 'min-w-0 text-[1.3rem] [overflow-wrap:anywhere]')}>{event.title}</span>
                  <span aria-hidden="true" className={styles.leader} />
                  <span className={cn(styles.display, styles.ink, 'shrink-0 text-[1.15rem] tabular-nums')}>{event.time}</span>
                </div>
                {event.description && <p className={cn(styles.italic, 'mt-1 pr-8 text-[1.05rem] leading-snug text-muted-foreground')}>{event.description}</p>}
              </li>
            ))}
          </ol>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
          {googleUrl && (
            <a href={googleUrl} target="_blank" rel="noopener noreferrer" className={cn(styles.pill, styles.pillLine)}>
              <ExternalLink className="size-3.5" aria-hidden="true" />
              Google Calendar
            </a>
          )}
          <button type="button" onClick={() => downloadWeddingIcs(wedding)} className={cn(styles.pill, styles.pillLine)}>
            <CalendarPlus className="size-3.5" aria-hidden="true" />
            Apple / Outlook
          </button>
        </div>
      </div>
    </section>
  );
}
