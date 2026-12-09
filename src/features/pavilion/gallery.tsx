import { MediaImage } from '@/components/media/media-image';
import { Reveal } from '@/components/layout/reveal';
import { cn } from '@/lib/utils';
import { SectionTitle } from './ornaments';
import styles from './pavilion.module.css';

const MAX_PHOTOS = 9;

/**
 * Photos as a matted mosaic: the first one wide, the rest in two staggered
 * columns of portrait mats, like prints laid out on a table. Every tile
 * reserves its own aspect ratio, so nothing shifts as images load.
 */
export function Mosaic({ images, names }: { images: string[]; names: [string, string] }) {
  if (images.length === 0) return null;
  const [lead, ...rest] = images.slice(0, MAX_PHOTOS);

  return (
    <section aria-labelledby="pavilion-gallery" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="pavilion-gallery" eyebrow="Moments we treasure" lead="Our" accent="Moments" />
        <ul className={cn(styles.mosaic, rest.length > 0 && 'pb-6')}>
          <Reveal as="li" className={cn(styles.tile, styles.tileWide)}>
            <div className={styles.tileInner}>
              <MediaImage src={lead} alt={`${names[0]} and ${names[1]}, photo 1`} fill sizes="(min-width: 640px) 28rem, 90vw" className="object-cover" />
            </div>
          </Reveal>
          {rest.map((src, index) => (
            <Reveal as="li" key={src} delay={(index % 2) * 0.08} className={cn(styles.tile, styles.tileTall, index % 2 === 1 && styles.tileOffset)}>
              <div className={styles.tileInner}>
                <MediaImage src={src} alt={`${names[0]} and ${names[1]}, photo ${index + 2}`} fill sizes="(min-width: 640px) 14rem, 45vw" className="object-cover" />
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
