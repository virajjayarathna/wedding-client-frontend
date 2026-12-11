import type { CSSProperties } from 'react';
import { paginateStory } from '@/domain/story-pages';
import { MediaImage } from '@/components/media/media-image';
import { cn } from '@/lib/utils';
import { SectionTitle } from './ornaments';
import styles from './lantern.module.css';

interface StoryProps {
  story: string;
  names: [string, string];
  photoUrl: string | null;
}

/**
 * The couple's story as a hand of cards: scrolling lays each one on top of
 * the last (position: sticky, no script), so it reads with one thumb and
 * every page stays in the document for screen readers.
 */
export function Story({ story, names, photoUrl }: StoryProps) {
  const pages = paginateStory(story, 320);
  if (pages.length === 0) return null;

  return (
    <section aria-labelledby="lantern-story" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="lantern-story" detail="bouquet">
          Our story
        </SectionTitle>
        <ol className={styles.stack}>
          {photoUrl && (
            <li className={cn(styles.card, styles.photoCard)} style={{ '--i': 0 } as CSSProperties}>
              <div className="absolute inset-0">
                <MediaImage src={photoUrl} alt={`${names[0]} and ${names[1]}`} fill sizes="(min-width: 30rem) 27rem, 90vw" className="object-cover" />
              </div>
            </li>
          )}
          {pages.map((page, index) => (
            <li key={index} className={styles.card} style={{ '--i': index + (photoUrl ? 1 : 0) } as CSSProperties}>
              <p className={cn(styles.story, 'text-[clamp(1.2rem,5.4vw,1.4rem)] leading-[1.55]')}>{page}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
