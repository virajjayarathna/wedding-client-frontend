'use client';

import { CalendarHeart, Camera, ChevronDown, ChevronRight, GlassWater, Music, Sparkles, Utensils, type LucideIcon } from 'lucide-react';
import { useId, useState, type ComponentType } from 'react';
import type { TimelineEvent, WeddingInfo } from '@/domain/invite';
import { Reveal } from '@/components/layout/reveal';
import { downloadWeddingIcs, googleCalendarUrl, weddingCalendarEvent } from '@/lib/calendar';
import { formatLongDate, formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { RingsIcon, SectionTitle } from './ornaments';
import styles from './heirloom.module.css';

type Icon = LucideIcon | ComponentType<{ className?: string }>;

/** Picks a timeline icon from the event's title; the admin only types words. */
function iconFor(title: string): Icon {
  const text = title.toLowerCase();
  if (/poruwa|ceremony|vows|nikah|church|temple|ring|wedding/.test(text)) return RingsIcon;
  if (/lunch|dinner|reception|breakfast|meal|feast|buffet/.test(text)) return Utensils;
  if (/toast|cocktail|drinks|champagne|bar/.test(text)) return GlassWater;
  if (/danc|music|band|dj|song/.test(text)) return Music;
  if (/photo|portrait/.test(text)) return Camera;
  return Sparkles;
}

/** The day: date, alternating timeline on a gold spine, then "Save our date". */
export function Celebration({ wedding }: { wedding: WeddingInfo }) {
  // No timeline entered yet: the ceremony itself is the one event.
  const events: TimelineEvent[] =
    wedding.timeline.length > 0
      ? wedding.timeline
      : [{ time: formatTime(wedding.weddingDate), title: wedding.ceremonyType === 'HOME_COMING' ? 'Homecoming' : 'Ceremony', description: wedding.venueName ?? undefined }];

  return (
    <section aria-labelledby="heirloom-day" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="heirloom-day" eyebrow={formatLongDate(wedding.weddingDate)} lead="The" accent="Celebration" />

        <ol className="relative">
          <span aria-hidden="true" className={styles.spine} />
          {events.map((event, index) => {
            const Icon = iconFor(event.title);
            const titleFirst = index % 2 === 0;
            const title = (
              <div className={cn('min-w-0', titleFirst ? 'text-right' : 'text-left')}>
                <p className={cn(styles.display, 'text-[1.05rem] tracking-[0.08em] [overflow-wrap:anywhere]')}>{event.title}</p>
                <span aria-hidden="true" className={cn('my-2 block h-px w-8 bg-ornament/60', titleFirst ? 'ml-auto' : '')} />
                {event.description && <p className={cn(styles.serifItalic, 'text-[0.98rem] leading-snug text-muted-foreground')}>{event.description}</p>}
              </div>
            );
            const time = (
              <p className={cn(styles.display, styles.accent, 'pt-0.5 text-[1.1rem] tracking-[0.06em]', titleFirst ? 'text-left' : 'text-right')}>{event.time}</p>
            );
            return (
              <Reveal as="li" key={`${event.time}-${index}`} delay={index * 0.06} className="relative grid grid-cols-[1fr_3rem_1fr] items-start gap-x-3 py-6">
                {titleFirst ? title : time}
                <span className={cn(styles.node, 'relative z-10 mx-auto flex size-12 items-center justify-center rounded-full')}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {titleFirst ? time : title}
              </Reveal>
            );
          })}
        </ol>

        <SaveTheDate wedding={wedding} />
      </div>
    </section>
  );
}

function SaveTheDate({ wedding }: { wedding: WeddingInfo }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const googleUrl = googleCalendarUrl(weddingCalendarEvent(wedding));
  const rowClass = 'flex min-h-14 w-full items-center gap-3 px-4 text-left text-[1.05rem] text-foreground transition-colors hover:bg-card';

  return (
    <div className={cn(styles.panel, 'mt-10 p-3')}>
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((value) => !value)} className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-1 text-left">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
          <CalendarHeart className="size-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn(styles.serif, 'block text-[1.25rem] leading-tight')}>Save our date</span>
          <span className="block text-xs text-muted-foreground">Add the wedding to your calendar</span>
        </span>
        <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-primary-soft">
          <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} />
        </span>
      </button>

      <div id={panelId} hidden={!open} className="mt-3 overflow-hidden rounded-xl border border-border bg-card/70">
        {googleUrl && (
          <a href={googleUrl} target="_blank" rel="noopener noreferrer" className={cn(rowClass, 'border-b border-border')}>
            <CalendarBadge label="31" />
            <span className="flex-1">Google Calendar</span>
            <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
          </a>
        )}
        <button type="button" onClick={() => downloadWeddingIcs(wedding)} className={cn(rowClass, 'cursor-pointer')}>
          <CalendarBadge label="17" />
          <span className="flex-1">Apple Calendar / Outlook</span>
          <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** Tiny calendar-page glyph; brand-neutral, in theme colours. */
function CalendarBadge({ label }: { label: string }) {
  return (
    <span aria-hidden="true" className="flex size-7 shrink-0 flex-col overflow-hidden rounded-md border border-border bg-card text-center">
      <span className="h-2 bg-primary" />
      <span className="flex-1 text-[0.7rem] leading-[1.1rem] font-semibold text-foreground">{label}</span>
    </span>
  );
}
