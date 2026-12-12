'use client';

import { useMemo } from 'react';
import { formatDate, formatYear } from '@/lib/format';
import Book from './book/book';
import type { BookCopy } from './book/pages';

interface LoveStoryGalleryProps {
  images: string[];
  /** In display order (homecoming: groom first). */
  names: [string, string];
  weddingDate: string;
}

/**
 * Section wrapper for the gallery book. Everything visual lives in ./book —
 * this only turns wedding data into the strings the covers and title pages
 * need. The horizontal clip matters: a closed book is slid a quarter-stage
 * sideways, which would otherwise give a phone a sideways scroll.
 */
export function LoveStoryGallery({ images, names, weddingDate }: LoveStoryGalleryProps) {
  const [first, second] = names;
  const copy: BookCopy = useMemo(() => {
    const year = formatYear(weddingDate);
    return {
      firstName: first,
      secondName: second,
      monogram: `${first.charAt(0)}${second.charAt(0)}`.toUpperCase(),
      dateLabel: formatDate(weddingDate),
      yearLabel: year ? `Est. ${year}` : '',
      coverSrc: images[0] ?? null,
    };
  }, [first, second, weddingDate, images]);

  if (images.length === 0) return null;

  return (
    <section id="gallery" aria-label="Gallery" className="section relative overflow-x-hidden bg-background">
      <Book images={images} copy={copy} />
    </section>
  );
}
