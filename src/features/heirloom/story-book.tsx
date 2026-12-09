'use client';

import { AnimatePresence, m, useReducedMotion, type PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { MediaImage } from '@/components/media/media-image';
import { cn } from '@/lib/utils';
import { Divider, PaisleyCorner, SectionTitle } from './ornaments';
import { paginateStory } from '@/domain/story-pages';
import styles from './heirloom.module.css';

interface StoryBookProps {
  story: string;
  /** Ceremony order (coupleNames). */
  names: [string, string];
  photoUrl: string | null;
}

const SWIPE_PX = 60;

/**
 * "Our story" as a keepsake book: a closed cover to tap open, then one page
 * per paragraph with arrows, dots and swipe. The story is plain text from
 * the admin — never HTML.
 */
export function StoryBook({ story, names, photoUrl }: StoryBookProps) {
  const pages = useMemo(() => paginateStory(story), [story]);
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [[page, direction], setPage] = useState<[number, 1 | -1]>([0, 1]);
  const pageRef = useRef<HTMLDivElement>(null);

  if (pages.length === 0) return null;
  const [first, second] = names;
  const last = pages.length - 1;

  const go = (next: number) => {
    if (next < 0 || next > last || next === page) return;
    setPage([next, next > page ? 1 : -1]);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE_PX) go(page + 1);
    else if (info.offset.x > SWIPE_PX) go(page - 1);
  };

  const openBook = () => {
    setOpen(true);
    // Move focus onto the first page so keyboard and screen-reader users follow the book.
    window.setTimeout(() => pageRef.current?.focus({ preventScroll: true }), reduced ? 0 : 650);
  };

  return (
    <section aria-labelledby="heirloom-story" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="heirloom-story" eyebrow="How it began" lead="Our" accent="Story" />

        <div className="relative" style={{ perspective: '1600px' }}>
          <AnimatePresence mode="wait" initial={false}>
            {!open ? (
              <m.button
                key="cover"
                type="button"
                onClick={openBook}
                className={cn(styles.book, 'block cursor-pointer rounded-lg')}
                style={{ transformOrigin: 'left center' }}
                exit={reduced ? { opacity: 0 } : { rotateY: -105, opacity: 0, transition: { duration: 0.6, ease: [0.65, 0, 0.35, 1] } }}
                whileTap={reduced ? undefined : { scale: 0.98 }}
              >
                <span className="sr-only">Open our story book</span>
                <span aria-hidden="true" className={styles.bookPages} />
                <span aria-hidden="true" className={styles.ribbon} />
                <span aria-hidden="true" className={styles.bookCover}>
                  <span className={styles.bookInset} />
                  <PaisleyCorner className={cn(styles.cornerOrnament, 'left-2 top-2')} />
                  <PaisleyCorner className={cn(styles.cornerOrnament, 'right-2 top-2')} rotate={90} />
                  <PaisleyCorner className={cn(styles.cornerOrnament, 'bottom-2 right-2')} rotate={180} />
                  <PaisleyCorner className={cn(styles.cornerOrnament, 'bottom-2 left-2')} rotate={270} />
                  <span className="absolute inset-0 flex flex-col items-center justify-center px-10">
                    {photoUrl && (
                      <span className="relative mb-4 block aspect-[3/4] w-[38%] overflow-hidden rounded-t-full">
                        <MediaImage src={photoUrl} alt="" fill sizes="7rem" className="object-cover" />
                      </span>
                    )}
                    <span className={cn(styles.display, styles.accent, 'block text-[2.1rem] tracking-[0.1em]')}>
                      {first.charAt(0)}
                      <span className={cn(styles.script, 'mx-0.5 text-[1.7rem]')}>&amp;</span>
                      {second.charAt(0)}
                    </span>
                    <Divider className="mt-2 scale-75" />
                    <span className={cn(styles.caps, 'mt-2 block text-[0.62rem]')}>Our story</span>
                  </span>
                </span>
              </m.button>
            ) : (
              <m.div
                key="pages"
                initial={reduced ? { opacity: 0 } : { opacity: 0, rotateY: 30 }}
                animate={{ opacity: 1, rotateY: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
                className={styles.book}
              >
                <div className={cn(styles.bookCover, 'overflow-hidden')}>
                  <span aria-hidden="true" className={styles.bookInset} />
                  <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                    <m.div
                      key={page}
                      ref={pageRef}
                      tabIndex={-1}
                      role="group"
                      aria-roledescription="page"
                      aria-label={`Page ${page + 1} of ${pages.length}`}
                      custom={direction}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, x: direction * 40 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, x: direction * -40 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      drag={pages.length > 1 && !reduced ? 'x' : false}
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.25}
                      onDragEnd={onDragEnd}
                      className="absolute inset-0 flex touch-pan-y flex-col items-center justify-center overflow-y-auto px-8 pt-10 pb-14 text-center outline-none"
                    >
                      <p className={cn(styles.serifItalic, 'text-[1.05rem] leading-relaxed text-foreground')}>{pages.at(page)}</p>
                      <p className={cn(styles.caps, 'absolute bottom-7 text-[0.62rem]')} aria-hidden="true">
                        {page + 1} / {pages.length}
                      </p>
                    </m.div>
                  </AnimatePresence>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>

        {!open ? (
          <p aria-hidden="true" className={cn(styles.caps, 'mt-12 text-center text-[0.62rem]')}>
            Tap the book to open
          </p>
        ) : (
          pages.length > 1 && (
            <div className="mt-8 flex items-center justify-center gap-5">
              <button type="button" className={styles.roundButton} onClick={() => go(page - 1)} disabled={page === 0} aria-label="Previous page">
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <div className="flex gap-1.5" aria-hidden="true">
                {pages.map((_, index) => (
                  <span key={index} className={cn('size-1.5 rounded-full transition-colors', index === page ? 'bg-ornament' : 'bg-ornament/30')} />
                ))}
              </div>
              <button type="button" className={styles.roundButton} onClick={() => go(page + 1)} disabled={page === last} aria-label="Next page">
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          )
        )}
      </div>
    </section>
  );
}
