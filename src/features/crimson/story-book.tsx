'use client';

import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useRef, useState, type TouchEvent } from 'react';
import { MediaImage } from '@/components/media/media-image';
import { paginateStory } from '@/domain/story-pages';
import { cn } from '@/lib/utils';
import { haptic, Rise } from './fx';
import { Divider, RoseSpray, SectionTitle } from './ornaments';
import styles from './crimson.module.css';

interface StoryBookProps {
  story: string;
  /** Ceremony order (coupleNames). */
  names: [string, string];
  photoUrl: string | null;
}

const SWIPE_PX = 50;
const FLIP_EASE = [0.65, 0, 0.35, 1] as const;

/** A page lying flat is "forward-in" (rises from underneath) or "back-in" (swings over from the left). */
const pageVariants = {
  enter: (direction: 1 | -1) => (direction > 0 ? { rotateY: 0, zIndex: 0, opacity: 1 } : { rotateY: -100, zIndex: 2, opacity: 1 }),
  center: { rotateY: 0, zIndex: 1, opacity: 1, transition: { duration: 0.75, ease: FLIP_EASE } },
  exit: (direction: 1 | -1) =>
    direction > 0
      ? { rotateY: -100, zIndex: 2, opacity: [1, 1, 0], transition: { duration: 0.75, ease: FLIP_EASE } }
      : { rotateY: 0, zIndex: 0, opacity: 0, transition: { duration: 0.2, delay: 0.55 } },
};

/**
 * "Our story" as a keepsake book. It bobs on the page; tap and the cover
 * swings open on its spine, then every page turn is a real flip — by arrow,
 * dot or swipe. The story is plain text from the admin, never HTML.
 */
export function StoryBook({ story, names, photoUrl }: StoryBookProps) {
  const pages = useMemo(() => paginateStory(story), [story]);
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [coverGone, setCoverGone] = useState(false);
  const [[page, direction], setPage] = useState<[number, 1 | -1]>([0, 1]);
  const pageRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  if (pages.length === 0) return null;
  const [first, second] = names;
  const last = pages.length - 1;

  const go = (next: number) => {
    if (next < 0 || next > last || next === page) return;
    haptic(8);
    setPage([next, next > page ? 1 : -1]);
  };

  const openBook = () => {
    haptic(14);
    setOpen(true);
    // Unmount the cover once it has swung away (its swing is ~1.2s).
    window.setTimeout(() => setCoverGone(true), reduced ? 0 : 1300);
    // Move focus onto the first page so keyboard and screen-reader users follow the book.
    window.setTimeout(() => pageRef.current?.focus({ preventScroll: true }), reduced ? 0 : 900);
  };

  const onTouchStart = (event: TouchEvent) => {
    touchX.current = event.touches.item(0)?.clientX ?? null;
  };
  const onTouchEnd = (event: TouchEvent) => {
    const start = touchX.current;
    const end = event.changedTouches.item(0)?.clientX;
    touchX.current = null;
    if (start === null || end === undefined) return;
    if (end - start < -SWIPE_PX) go(page + 1);
    else if (end - start > SWIPE_PX) go(page - 1);
  };

  return (
    <section aria-labelledby="crimson-story" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="crimson-story" eyebrow="How it began" lead="Our" accent="Story" />

        <Rise scale={0.94} y={30}>
          <div className={styles.bookStage}>
            <span aria-hidden="true" className={styles.bookShadow} />
            <div className={styles.bookBob} data-still={open}>
              <span aria-hidden="true" className={styles.bookPages} />
              <span aria-hidden="true" className={styles.ribbon} />

              {/* The pages sit under the cover from the start. */}
              <div className={styles.book} inert={!open} aria-hidden={!open ? true : undefined}>
                <span aria-hidden="true" className={styles.bookInset} />
                <div className="absolute inset-0 isolate overflow-hidden rounded-[3px_8px_8px_3px]" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
                  <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                    <m.div
                      key={page}
                      ref={pageRef}
                      tabIndex={-1}
                      role="group"
                      aria-roledescription="page"
                      aria-label={`Page ${page + 1} of ${pages.length}`}
                      custom={direction}
                      variants={reduced ? undefined : pageVariants}
                      initial={reduced ? { opacity: 0 } : 'enter'}
                      animate={reduced ? { opacity: 1 } : 'center'}
                      exit={reduced ? { opacity: 0 } : 'exit'}
                      className={cn(styles.pageBody, 'flex touch-pan-y flex-col items-center justify-center overflow-y-auto px-8 pt-10 pb-14 text-center outline-none')}
                    >
                      <svg viewBox="0 0 12 12" className="mb-4 size-2.5 shrink-0 text-ornament" fill="currentColor" aria-hidden="true">
                        <path d="M6 0 L7.2 4.8 L12 6 L7.2 7.2 L6 12 L4.8 7.2 L0 6 L4.8 4.8 Z" />
                      </svg>
                      <p className={cn(styles.serifItalic, page === 0 && styles.dropCap, 'text-[1.08rem] leading-relaxed text-foreground')}>{pages.at(page)}</p>
                      <p className={cn(styles.caps, 'absolute bottom-7 text-[0.62rem]')} aria-hidden="true">
                        {page + 1} / {pages.length}
                      </p>
                    </m.div>
                  </AnimatePresence>
                </div>
              </div>

              {!coverGone && (
                <m.button
                  type="button"
                  onClick={openBook}
                  disabled={open}
                  className={styles.cover}
                  animate={open && !reduced ? { rotateY: -168, opacity: 0 } : { rotateY: 0, opacity: 1 }}
                  transition={{ rotateY: { duration: 1.15, ease: FLIP_EASE }, opacity: { duration: 0.4, delay: open ? 0.75 : 0 } }}
                  whileTap={reduced || open ? undefined : { scale: 0.97 }}
                >
                  <span className="sr-only">Open our story book</span>
                  <span aria-hidden="true" className={cn(styles.book, '[backface-visibility:hidden]')}>
                    <span className={styles.bookInset} />
                    <RoseSpray className={cn(styles.cornerOrnament, 'left-2 top-2')} />
                    <RoseSpray className={cn(styles.cornerOrnament, 'right-2 bottom-2')} rotate={180} />
                    <span className="absolute inset-0 flex flex-col items-center justify-center px-10">
                      {photoUrl && (
                        <span className="relative mb-4 block aspect-[3/4] w-[38%] overflow-hidden rounded-t-full">
                          <MediaImage src={photoUrl} alt="" fill sizes="7rem" className="object-cover" />
                        </span>
                      )}
                      <span className={cn(styles.display, styles.accent, 'block text-[2.1rem] tracking-[0.1em]')}>
                        {first.charAt(0)}
                        <span className={cn(styles.script, styles.crimson, 'mx-0.5 text-[1.7rem]')}>&amp;</span>
                        {second.charAt(0)}
                      </span>
                      <Divider className="mt-2 scale-75" />
                      <span className={cn(styles.caps, 'mt-2 block text-[0.62rem]')}>Our story</span>
                    </span>
                    <span className={styles.coverShine} />
                  </span>
                  <span aria-hidden="true" className={styles.coverBack} />
                </m.button>
              )}
            </div>
          </div>
        </Rise>

        {!open ? (
          <p aria-hidden="true" className={cn(styles.caps, styles.pulse, 'mt-14 text-center text-[0.62rem]')}>
            Tap the book to open
          </p>
        ) : (
          pages.length > 1 && (
            <div className="mt-12 flex items-center justify-center gap-5">
              <button type="button" className={styles.roundButton} onClick={() => go(page - 1)} disabled={page === 0} aria-label="Previous page">
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {pages.map((_, index) => (
                  <span key={index} className={styles.dot} data-active={index === page} />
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
