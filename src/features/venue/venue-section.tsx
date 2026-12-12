'use client';

import { CalendarPlus, Navigation } from 'lucide-react';
import type { WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { MediaImage } from '@/components/media/media-image';
import { Reveal } from '@/components/layout/reveal';
import { SectionHeading } from '@/components/layout/section-heading';
import { Button } from '@/components/ui/button';
import { formatLongDate, formatTime } from '@/lib/format';
import { downloadWeddingIcs, googleCalendarUrl, weddingCalendarEvent } from '@/lib/calendar';

/**
 * Where and when, as two ruled rows beside a portrait of the couple. The
 * date is read once more here because this is the section a guest comes
 * back to on the day.
 */
export function VenueSection({ wedding }: { wedding: WeddingInfo }) {
  const googleUrl = googleCalendarUrl(weddingCalendarEvent(wedding));
  const hasPhoto = Boolean(wedding.heroPhotoUrl);

  return (
    <section id="venue" aria-labelledby="venue-title" className="section bg-background scroll-mt-4">
      <div className={`section-inner grid items-start gap-x-16 gap-y-2 ${hasPhoto ? 'md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]' : ''}`}>
        <div>
          <SectionHeading id="venue-title" title="The celebration" />

          <Reveal variant="left" delay={0.1}>
            <dl className="border-t border-border">
              <div className="grid gap-1 border-b border-border py-6 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6">
                <dt className="text-base text-muted-foreground">Date & time</dt>
                <dd>
                  <p className="font-heading text-2xl text-foreground">{formatLongDate(wedding.weddingDate)}</p>
                  <p className="mt-1 text-lg text-muted-foreground">{formatTime(wedding.weddingDate)} onwards</p>
                </dd>
              </div>
              <div className="grid gap-1 border-b border-border py-6 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6">
                <dt className="text-base text-muted-foreground">Venue</dt>
                <dd>
                  <p className="font-heading text-2xl text-foreground">{wedding.venueName ?? 'To be announced'}</p>
                  {wedding.venueAddress && (
                    <address className="mt-1 whitespace-pre-line text-lg not-italic text-muted-foreground">{wedding.venueAddress}</address>
                  )}
                </dd>
              </div>
            </dl>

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
              <Button variant="outline" onClick={() => downloadWeddingIcs(wedding)}>
                <CalendarPlus aria-hidden="true" />
                Apple / Outlook
              </Button>
            </div>
          </Reveal>
        </div>

        {wedding.heroPhotoUrl && (
          <Reveal variant="clip" delay={0.15} className="mx-auto mt-12 w-full max-w-md md:mt-0">
            <div className="frame-double relative aspect-[4/5] overflow-hidden rounded-sm bg-card p-2">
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
      </div>
    </section>
  );
}
