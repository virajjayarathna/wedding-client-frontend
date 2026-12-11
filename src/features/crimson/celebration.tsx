'use client';

import { m, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { CalendarHeart, Camera, ChevronDown, ChevronRight, GlassWater, Music, Sparkles, Utensils, type LucideIcon } from 'lucide-react';
import { useId, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import type { TimelineEvent, WeddingInfo } from '@/domain/invite';
import { downloadWeddingIcs, googleCalendarUrl, weddingCalendarEvent } from '@/lib/calendar';
import { formatLongDate, formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { haptic, Rise } from './fx';
import { RingsIcon, SectionTitle } from './ornaments';
import styles from './crimson.module.css';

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

/**
 * The day: the date, then a timeline whose gold thread draws itself down the
 * page as you scroll; each stop swings in from its own side and its icon pops
 * onto the spine. Closes with "Save our date".
 */
export function Celebration({ wedding }: { wedding: WeddingInfo }) {
  const reduced = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 60%'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 110, damping: 26, restDelta: 0.001 });

  // No timeline entered yet: the ceremony itself is the one event.
  const events: TimelineEvent[] =
    wedding.timeline.length > 0
      ? wedding.timeline
      : [{ time: formatTime(wedding.weddingDate), title: wedding.ceremonyType === 'HOME_COMING' ? 'Homecoming' : 'Ceremony', description: wedding.venueName ?? undefined }];

  return (
    <section aria-labelledby="crimson-day" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="crimson-day" eyebrow={formatLongDate(wedding.weddingDate)} lead="The" accent="Celebration" />

        <ol ref={listRef} className="relative">
          <span aria-hidden="true" className={styles.spineTrack} />
          {reduced ? <span aria-hidden="true" className={styles.spineFill} /> : <m.span aria-hidden="true" className={styles.spineFill} style={{ scaleY }} />}
          {events.map((event, index) => {
            const Icon = iconFor(event.title);
            const titleFirst = index % 2 === 0;
            const title = (
              <div className={cn('min-w-0', titleFirst ? 'text-right' : 'text-left')}>
                <p className={cn(styles.display, 'text-[0.98rem] tracking-[0.04em] [overflow-wrap:break-word]')}>{event.title}</p>
                <span aria-hidden="true" className={cn('my-2 block h-px w-8 bg-ornament/60', titleFirst ? 'ml-auto' : '')} />
                {event.description && <p className={cn(styles.serifItalic, 'text-[0.98rem] leading-snug text-muted-foreground')}>{event.description}</p>}
              </div>
            );
            const time = (
              <p className={cn(styles.display, styles.accent, 'pt-0.5 text-[1.1rem] tracking-[0.06em]', titleFirst ? 'text-left' : 'text-right')}>{event.time}</p>
            );
            const side = titleFirst ? -1 : 1;
            return (
              <li key={`${event.time}-${index}`} className="relative grid grid-cols-[1fr_3rem_1fr] items-start gap-x-3 py-6">
                <Rise x={side * 26} y={0} delay={0.05}>
                  {titleFirst ? title : time}
                </Rise>
                <Node reduced={Boolean(reduced)} ping={index * 0.9}>
                  <Icon className="size-5" aria-hidden="true" />
                </Node>
                <Rise x={-side * 26} y={0} delay={0.15}>
                  {titleFirst ? time : title}
                </Rise>
              </li>
            );
          })}
        </ol>

        <SaveTheDate wedding={wedding} />
      </div>
    </section>
  );
}

/** The icon on the spine springs in with a little overshoot, then pings softly. */
function Node({ children, reduced, ping }: { children: ReactNode; reduced: boolean; ping: number }) {
  if (reduced) {
    return <span className={cn(styles.node, 'relative z-10 mx-auto flex size-12 items-center justify-center rounded-full')}>{children}</span>;
  }
  return (
    <m.span
      className={cn(styles.node, 'relative z-10 mx-auto flex size-12 items-center justify-center rounded-full')}
      style={{ '--ping': `${ping}s` } as CSSProperties}
      initial={{ scale: 0, rotate: -120 }}
      whileInView={{ scale: 1, rotate: 0 }}
      viewport={{ once: true, margin: '-48px' }}
      transition={{ type: 'spring', stiffness: 220, damping: 13 }}
    >
      {children}
    </m.span>
  );
}

function SaveTheDate({ wedding }: { wedding: WeddingInfo }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const googleUrl = googleCalendarUrl(weddingCalendarEvent(wedding));
  const occasion = wedding.ceremonyType === 'HOME_COMING' ? 'homecoming' : 'wedding';
  const rowClass = 'flex min-h-14 w-full items-center gap-3 px-4 text-left text-[1.05rem] text-foreground transition-colors hover:bg-card active:bg-card';

  return (
    <Rise y={26} className={cn(styles.panel, 'mt-10 p-3')}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          haptic(8);
          setOpen((value) => !value);
        }}
        className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-1 text-left"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-seal text-background">
          <CalendarHeart className="size-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn(styles.serif, 'block text-[1.25rem] leading-tight')}>Save our date</span>
          <span className="block text-xs text-muted-foreground">Add the {occasion} to your calendar</span>
        </span>
        <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-primary-soft">
          <ChevronDown className={cn('size-4 transition-transform duration-500', open && 'rotate-180')} />
        </span>
      </button>

      <div id={panelId} className={styles.collapse} data-open={open} inert={!open}>
        <div>
          <div className="mt-3 overflow-hidden rounded-xl border border-border bg-card/70">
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
      </div>
    </Rise>
  );
}

/** Tiny calendar-page glyph; brand-neutral, in theme colours. */
function CalendarBadge({ label }: { label: string }) {
  return (
    <span aria-hidden="true" className="flex size-7 shrink-0 flex-col overflow-hidden rounded-md border border-border bg-card text-center">
      <span className="h-2 bg-seal" />
      <span className="flex-1 text-[0.7rem] leading-[1.1rem] font-semibold text-foreground">{label}</span>
    </span>
  );
}
