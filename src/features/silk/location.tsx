import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import type { WeddingInfo } from '@/domain/invite';
import { cn } from '@/lib/utils';
import { InView, Medallion, SectionTitle } from './ornaments';
import styles from './silk.module.css';

/** The admin's maps link when set, otherwise a Google Maps search for the venue. */
function mapsHref(wedding: WeddingInfo): string | null {
  if (wedding.venueMapsUrl) return wedding.venueMapsUrl;
  const query = [wedding.venueName, wedding.venueAddress].filter(Boolean).join(', ');
  return query ? `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query }).toString()}` : null;
}

/**
 * "THE Location": the venue on a soft arched card (the pin drops in and
 * settles), then a hand-drawn map whose dotted route draws itself to the pin.
 * The map is decoration and a link to the real one — no map provider loads
 * on the page, so the guest's invite link never leaks to one.
 */
export function Location({ wedding }: { wedding: WeddingInfo }) {
  if (!wedding.venueName && !wedding.venueAddress) return null;
  const href = mapsHref(wedding);
  const address = wedding.venueAddress?.split('\n').filter(Boolean).join(', ');

  return (
    <section id="location" aria-labelledby="silk-location" className={styles.section}>
      <SectionTitle id="silk-location" eyebrow="How to find us" lead="The" script="Location" />

      <InView className={cn(styles.venueCard, styles.rise)}>
        <Medallion className={cn(styles.detailIcon, styles.pinDrop)}>
          <MapPin className="size-5" />
        </Medallion>
        <p className={styles.venueOver}>Venue</p>
        {wedding.venueName && <p className={styles.venueName}>{wedding.venueName}</p>}
        {address && <address className={styles.venueAddress}>{address}</address>}
        {href && (
          <a href={href} target="_blank" rel="noopener noreferrer" className={styles.venueLink}>
            <Navigation className="size-3.5" aria-hidden="true" />
            Get directions
          </a>
        )}
      </InView>

      {href && (
        <InView className={styles.mapCard}>
          <svg aria-hidden="true" viewBox="0 0 360 240" className={styles.map} preserveAspectRatio="xMidYMid slice">
            <rect width="360" height="240" className={styles.mapPaper} />
            <path d="M-10 168 C 70 138, 120 196, 180 170 S 300 110, 370 138 L 370 166 C 300 140, 250 202, 180 198 S 70 170, -10 198 Z" className={styles.mapWater} />
            <path d="M24 24 h78 v52 h-78 Z M252 178 h86 v48 h-86 Z M248 22 h66 v44 h-66 Z" className={styles.mapPark} />
            <g className={styles.mapRoads}>
              <path d="M0 104 C 90 88, 180 120, 360 78" />
              <path d="M126 0 C 136 86, 116 150, 146 240" />
              <path d="M228 0 C 218 66, 258 130, 244 240" />
              <path d="M0 44 L 360 34" />
            </g>
            <g className={styles.mapLanes}>
              <path d="M0 218 L 126 186 M64 0 L 84 240 M306 0 L 326 240 M166 66 L 360 164" />
            </g>
            <path d="M72 214 C 104 166, 154 154, 166 122 S 216 80, 236 92" className={styles.mapRoute} />
            <circle cx="72" cy="214" r="5" className={styles.mapStart} />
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
