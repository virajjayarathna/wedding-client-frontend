'use client';

import {
  CalendarHeart,
  CalendarPlus,
  ChevronDown,
  ExternalLink,
  GlassWater,
  Music,
  PartyPopper,
  Shirt,
  Sparkles,
  Utensils,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import type { TimelineEvent, WeddingInfo } from '@/domain/invite';
import { downloadWeddingIcs, googleCalendarUrl, weddingCalendarEvent } from '@/lib/calendar';
import { formatDate, formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { InView, Medallion, SectionTitle } from './ornaments';
import styles from './silk.module.css';

/** Two interlocking rings, as on the design's ceremony card (lucide has none). */
function Rings({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" focusable="false">
      <circle cx="9" cy="13" r="5.5" />
      <circle cx="15" cy="13" r="5.5" />
      <path d="M7.5 5.5 9 3.5h6l1.5 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** An icon for an order-of-the-day entry, guessed from its title. */
function eventIcon(title: string): LucideIcon | null {
  const text = title.toLowerCase();
  if (/(dinner|lunch|breakfast|reception|meal|feast|buffet)/.test(text)) return Utensils;
  if (/(dance|dancing|music|band|dj|baila)/.test(text)) return Music;
  if (/(toast|drink|cocktail|welcome)/.test(text)) return GlassWater;
  if (/(arrive|arrival|guests|gather)/.test(text)) return Users;
  if (/(cake|party|celebrat|entrance)/.test(text)) return PartyPopper;
  return null;
}

/** One arched card: an icon ring, the occasion in script, the time, a rule, the place. */
function ArchDetail({ icon, title, time, lines, index }: { icon: ReactNode; title: string; time: string; lines: string[]; index: number }) {
  return (
    <InView as="li" className={styles.detail} style={{ '--i': index } as CSSProperties}>
      <Medallion className={styles.detailIcon}>{icon}</Medallion>
      <h3 className={styles.detailTitle}>{title}</h3>
      <p className={styles.detailTime}>{time}</p>
      <span aria-hidden="true" className={styles.detailRule} />
      {lines.map((line, lineIndex) => (
        <p key={lineIndex} className={styles.detailLine}>
          {line}
        </p>
      ))}
    </InView>
  );
}

/**
 * "THE Details": the ceremony on a tall arched card, then every entry of the
 * order of the day on its own (reception, dinner, dancing…). Cards tip up
 * out of the page as they arrive and their icon rings draw. Then the dress
 * code, and a "Save our date" drawer that opens onto the calendar buttons.
 */
export function Details({ wedding }: { wedding: WeddingInfo }) {
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const venueLines = [wedding.venueName, wedding.venueAddress?.split('\n').filter(Boolean).join(', ')].filter((line): line is string => Boolean(line));
  const events: TimelineEvent[] = wedding.timeline;

  return (
    <section id="details" aria-labelledby="silk-details" className={styles.section}>
      <SectionTitle id="silk-details" eyebrow={formatDate(wedding.weddingDate)} lead="The" script="Details" />

      <ul className={styles.details}>
        <ArchDetail
          index={0}
          icon={isHomeComing ? <Sparkles className="size-6" /> : <Rings className="size-6" />}
          title={isHomeComing ? 'Homecoming' : 'Ceremony'}
          time={formatTime(wedding.weddingDate)}
          lines={venueLines}
        />
        {events.map((event, index) => {
          const Icon = eventIcon(event.title) ?? CalendarHeart;
          return (
            <ArchDetail
              key={`${event.time}-${index}`}
              index={index + 1}
              icon={<Icon className="size-6" />}
              title={event.title}
              time={event.time}
              lines={event.description ? [event.description] : []}
            />
          );
        })}
      </ul>

      {wedding.dressCode && <DressCode wedding={wedding} />}
      <SaveOurDate wedding={wedding} />
    </section>
  );
}

function DressCode({ wedding }: { wedding: WeddingInfo }) {
  return (
    <InView className={cn(styles.softCard, styles.rise, 'mt-8 px-6 py-7 text-center')}>
      <Medallion className={cn(styles.detailIcon, 'mx-auto')}>
        <Shirt className="size-5" />
      </Medallion>
      <h3 className={cn(styles.detailTitle, 'mt-3')}>Dress code</h3>
      <p className={styles.detailTime}>{wedding.dressCode}</p>
      {wedding.dressCodeNote && <p className={cn(styles.detailLine, 'mt-2')}>{wedding.dressCodeNote}</p>}
      {wedding.dressCodeColors.length > 0 && (
        <ul className={styles.swatches} aria-label="Suggested colours">
          {wedding.dressCodeColors.map((colour, index) => (
            <li key={colour} style={{ '--i': index, '--swatch': colour } as CSSProperties}>
              <span className="sr-only">{colour}</span>
            </li>
          ))}
        </ul>
      )}
    </InView>
  );
}

function SaveOurDate({ wedding }: { wedding: WeddingInfo }) {
  const googleUrl = googleCalendarUrl(weddingCalendarEvent(wedding));
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const occasion = wedding.ceremonyType === 'HOME_COMING' ? 'homecoming' : 'wedding';

  return (
    <InView className={cn(styles.drawer, styles.rise, 'mt-8')}>
      <div data-open={open} className={styles.drawerInner}>
        <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((value) => !value)} className={styles.drawerToggle}>
          <span aria-hidden="true" className={styles.drawerBadge}>
            <CalendarHeart className="size-5" />
          </span>
          <span className="min-w-0 flex-1 text-left">
            <span className={styles.drawerTitle}>Save Our Date</span>
            <span className={styles.drawerNote}>Add the {occasion} to your calendar</span>
          </span>
          <span aria-hidden="true" className={styles.drawerChevron}>
            <ChevronDown className="size-4" />
          </span>
        </button>
        <div id={panelId} className={styles.drawerPanel} inert={!open}>
          <div className="min-h-0 overflow-hidden">
            <div className="grid gap-3 px-4 pb-4 min-[380px]:grid-cols-2">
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
    </InView>
  );
}
