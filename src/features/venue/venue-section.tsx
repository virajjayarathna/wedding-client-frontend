'use client';

import { CalendarPlus, Clock, MapPin, Navigation } from 'lucide-react';
import type { WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { MediaImage } from '@/components/media/media-image';
import { Reveal } from '@/components/layout/reveal';
import { SectionHeading } from '@/components/layout/section-heading';
import { Button } from '@/components/ui/button';
import { formatLongDate, formatTime } from '@/lib/format';
import { googleCalendarUrl, icsFile, type CalendarEvent } from './calendar';

function calendarEvent(wedding: WeddingInfo): CalendarEvent {
  const [first, second] = coupleNames(wedding);
  const occasion = wedding.ceremonyType === 'HOME_COMING' ? 'Homecoming' : 'Wedding';
  return {
    title: `${occasion} of ${first} & ${second}`,
    description: 'We can’t wait to celebrate with you.',
    location: [wedding.venueName, wedding.venueAddress].filter(Boolean).join(', '),
    startIso: wedding.weddingDate,
    durationHours: 5,
  };
}

function downloadIcs(wedding: WeddingInfo) {
  const ics = icsFile(calendarEvent(wedding), `${wedding.weddingSlug || 'wedding'}@invite`);
  if (!ics) return;
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'wedding.ics';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function VenueSection({ wedding }: { wedding: WeddingInfo }) {
  const googleUrl = googleCalendarUrl(calendarEvent(wedding));

  return (
    <section id="venue" aria-labelledby="venue-title" className="section bg-background scroll-mt-4">
      <div className="section-inner">
        <SectionHeading id="venue-title" eyebrow="When & where" title="The celebration" />

        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
          {wedding.heroPhotoUrl && (
            <Reveal className="mx-auto w-full max-w-md">
              <div className="frame-double relative aspect-[4/5] overflow-hidden rounded-sm bg-card p-2 shadow-lifted">
                <div className="relative h-full w-full overflow-hidden">
                  <MediaImage
                    src={wedding.heroPhotoUrl}
                    alt={`${coupleNames(wedding).join(' and ')}`}
                    fill
                    sizes="(min-width: 768px) 28rem, 90vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </Reveal>
          )}

          <Reveal delay={0.1} className={wedding.heroPhotoUrl ? '' : 'md:col-span-2 mx-auto max-w-lg'}>
            <ul className="space-y-8">
              <li className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-ornament/50 text-primary-ink">
                  <Clock className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow">Date & time</p>
                  <p className="mt-1.5 font-heading text-xl text-foreground">{formatLongDate(wedding.weddingDate)}</p>
                  <p className="text-muted-foreground">{formatTime(wedding.weddingDate)} onwards</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-ornament/50 text-primary-ink">
                  <MapPin className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow">Venue</p>
                  <p className="mt-1.5 font-heading text-xl text-foreground">{wedding.venueName ?? 'To be announced'}</p>
                  {wedding.venueAddress && (
                    <address className="whitespace-pre-line not-italic text-muted-foreground">{wedding.venueAddress}</address>
                  )}
                </div>
              </li>
            </ul>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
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
              <Button variant="outline" onClick={() => downloadIcs(wedding)}>
                <CalendarPlus aria-hidden="true" />
                Apple / Outlook
              </Button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
