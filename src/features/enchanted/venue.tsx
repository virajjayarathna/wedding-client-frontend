import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import type { WeddingInfo } from '@/domain/invite';
import { cn } from '@/lib/utils';
import { Corners, Divider, InView, Medallion, SectionTitle } from './ornaments';
import styles from './enchanted.module.css';

/** The admin's maps link when set, otherwise a Google Maps search for the venue. */
function mapsHref(wedding: WeddingInfo): string | null {
  if (wedding.venueMapsUrl) return wedding.venueMapsUrl;
  const query = [wedding.venueName, wedding.venueAddress].filter(Boolean).join(', ');
  return query ? `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query }).toString()}` : null;
}

/**
 * The venue card (a gold pin drops in and rings, then "Get directions"), and
 * under it a little painted map: streets, a river, a dotted route that draws
 * itself to the pin. The map is decoration and a link to the real one — no
 * map provider is loaded on the page, so the guest's link never leaks to one.
 */
export function Venue({ wedding }: { wedding: WeddingInfo }) {
  if (!wedding.venueName && !wedding.venueAddress) return null;
  const href = mapsHref(wedding);
  return (
    <section id="venue" aria-labelledby="enchanted-venue" className={styles.section}>
      <SectionTitle id="enchanted-venue" eyebrow="The setting">
        The Venue
      </SectionTitle>
      <InView className={cn(styles.card, styles.cardRise, styles.venueCard, 'mt-10 px-6 pt-9 pb-8 text-center')}>
        <Corners />
        <Medallion tone="gold" className={styles.pin}>
          <MapPin className="size-6" />
        </Medallion>
        {wedding.venueName && <p className={cn(styles.cardTitle, 'mt-5 [overflow-wrap:anywhere]')}>{wedding.venueName}</p>}
        {wedding.venueAddress && <address className={cn(styles.prose, styles.muted, 'mt-1 whitespace-pre-line not-italic')}>{wedding.venueAddress}</address>}
        <Divider className="mt-4" />
        {href && (
          <a href={href} target="_blank" rel="noopener noreferrer" className={cn(styles.gold, styles.goldSweep, 'mt-6 w-full')}>
            <Navigation className="size-4" aria-hidden="true" />
            Get directions
          </a>
        )}
      </InView>
      {href && (
        <InView className={cn(styles.mapCard, 'mt-6')}>
          <svg aria-hidden="true" viewBox="0 0 360 220" className={styles.map} preserveAspectRatio="xMidYMid slice">
            <rect width="360" height="220" className={styles.mapPaper} />
            <path d="M-10 150 C 60 120, 110 175, 170 150 S 290 90, 370 120 L 370 150 C 290 122, 240 182, 170 178 S 60 150, -10 180 Z" className={styles.mapRiver} />
            <path d="M30 20 h70 v50 h-70 Z M250 160 h80 v50 h-80 Z M240 20 h60 v40 h-60 Z" className={styles.mapPark} />
            <g className={styles.mapRoads}>
              <path d="M0 95 C 90 80, 180 110, 360 70" />
              <path d="M120 0 C 130 80, 110 140, 140 220" />
              <path d="M220 0 C 210 60, 250 120, 236 220" />
              <path d="M0 40 L 360 30" />
            </g>
            <g className={styles.mapLanes}>
              <path d="M0 200 L 120 170 M60 0 L 80 220 M300 0 L 320 220 M160 60 L 360 150" />
            </g>
            <path d="M70 196 C 100 150, 150 140, 160 110 S 210 70, 226 82" className={styles.mapRoute} />
            <circle cx="70" cy="196" r="5" className={styles.mapStart} />
          </svg>
          <span aria-hidden="true" className={styles.mapPin}>
            <MapPin className="size-9" />
          </span>
          <a href={href} target="_blank" rel="noopener noreferrer" className={styles.mapLink}>
            Open in Maps
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </InView>
      )}
    </section>
  );
}
