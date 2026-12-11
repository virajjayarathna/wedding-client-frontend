import Image from 'next/image';
import { Navigation } from 'lucide-react';
import type { WeddingInfo } from '@/domain/invite';
import { Reveal } from '@/components/layout/reveal';
import { formatLongDate, formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { CHAPEL_SRC, SectionTitle, SnowCap } from './ornaments';
import styles from './snowglobe.module.css';

/** The admin's maps link when set, otherwise a Google Maps search for the venue. */
function mapsHref(wedding: WeddingInfo): string | null {
  if (wedding.venueMapsUrl) return wedding.venueMapsUrl;
  const query = [wedding.venueName, wedding.venueAddress].filter(Boolean).join(', ');
  return query ? `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query }).toString()}` : null;
}

export function Venue({ wedding }: { wedding: WeddingInfo }) {
  if (!wedding.venueName && !wedding.venueAddress) return null;
  const href = mapsHref(wedding);
  return (
    <section id="venue" aria-labelledby="snowglobe-venue" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="snowglobe-venue">Where we gather</SectionTitle>
        <Reveal className="mt-9">
          <div className={styles.card}>
            <SnowCap />
            <div aria-hidden="true" className={styles.venuePicture}>
              <Image src={CHAPEL_SRC} alt="" fill sizes="(min-width: 30rem) 27rem, 90vw" className="object-cover object-[50%_55%]" />
            </div>
            <div className="relative px-6 pt-1 pb-9 text-center">
              {wedding.venueName && <p className="font-heading text-[1.6rem] leading-tight font-medium text-balance [overflow-wrap:anywhere]">{wedding.venueName}</p>}
              {wedding.venueAddress && <address className="mt-2 text-[1.0625rem] leading-[1.65] whitespace-pre-line text-muted-foreground not-italic">{wedding.venueAddress}</address>}
              <dl className={styles.facts}>
                <div>
                  <dt>Date</dt>
                  <dd>{formatLongDate(wedding.weddingDate)}</dd>
                </div>
                <div>
                  <dt>Time</dt>
                  <dd>{formatTime(wedding.weddingDate)}</dd>
                </div>
              </dl>
              {href && (
                <a href={href} target="_blank" rel="noopener noreferrer" className={cn(styles.primary, 'mt-7 w-full')}>
                  <Navigation className="size-4" aria-hidden="true" />
                  Get directions
                </a>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
