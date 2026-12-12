'use client';

import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import type { WeddingInfo } from '@/domain/invite';
import { MediaImage } from '@/components/media/media-image';
import { Button } from '@/components/ui/button';
import { formatLongDate } from '@/lib/format';
import { coupleNames } from '@/domain/invite-model';

interface HeroSectionProps {
  wedding: WeddingInfo;
  onRsvp: () => void;
  /** False while the envelope is still sealed over the page: the entrance waits for it. */
  opened?: boolean;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The first screen: the cover photo fills it and the couple's names rest at
 * its foot, flush left, in the script face: the largest type on the page.
 * Copy over the photo is always light on a fixed off-black scrim (`scrim`
 * tokens), whatever the theme. Without a cover photo the same composition sits
 * on a quiet paper panel in theme colours.
 */
export function HeroSection({ wedding, onRsvp, opened = true }: HeroSectionProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', reduced ? '0%' : '12%']);
  // As the guest scrolls on, the names drift up and fade a little faster than the page.
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', reduced ? '0%' : '-18%']);
  const copyFade = useTransform(scrollYProgress, [0, 0.7], [1, reduced ? 1 : 0]);
  // Entrance, once the envelope has handed over. `initial` is the same on
  // server and client (the server can't know about reduced motion); reduced
  // motion only makes the change instant.
  const hidden = { opacity: 0, y: 28, filter: 'blur(6px)' };
  const enter = (delay: number) => ({
    initial: hidden,
    animate: opened ? { opacity: 1, y: 0, filter: 'blur(0px)' } : hidden,
    transition: reduced ? { duration: 0 } : { duration: 1.1, ease: EASE, delay },
  });
  const [first, second] = coupleNames(wedding);
  const hasPhoto = Boolean(wedding.coverPhotoUrl);
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const ink = hasPhoto ? 'text-scrim-ink' : 'text-foreground';
  const quiet = hasPhoto ? 'text-scrim-ink/85' : 'text-muted-foreground';

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] items-end overflow-hidden"
    >
      {hasPhoto ? (
        <>
          <m.div style={{ y: photoY }} className="absolute inset-0 -z-20 scale-110">
            <m.div
              className="absolute inset-0"
              initial={{ scale: 1.12 }}
              animate={{ scale: opened || reduced ? 1 : 1.12 }}
              transition={reduced ? { duration: 0 } : { duration: 2.6, ease: EASE }}
            >
            <MediaImage
              src={wedding.coverPhotoUrl ?? ''}
              alt=""
              fill
              preload
              fetchPriority="high"
              sizes="100vw"
              className="object-cover"
            />
            </m.div>
          </m.div>
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-scrim/85 via-scrim/35 to-scrim/10" />
        </>
      ) : (
        <div aria-hidden="true" className="paper-texture absolute inset-0 -z-10 bg-surface" />
      )}

      <m.div
        style={{ y: copyY, opacity: copyFade }}
        className={`relative mx-auto w-full max-w-6xl px-6 pb-[max(7rem,env(safe-area-inset-bottom))] pt-32 sm:pb-28 ${ink}`}
      >
        <h1 id="hero-title" className={`display-script text-[clamp(4rem,19vw,9rem)] ${ink}`}>
          <m.span className="block" {...enter(0.15)}>
            {first}
          </m.span>
          <m.span className="block pl-[0.5em]" {...enter(0.4)}>
            &amp; {second}
          </m.span>
        </h1>

        <m.div className="mt-8 flex flex-col gap-8 sm:mt-12 sm:flex-row sm:items-end sm:justify-between" {...enter(0.75)}>
          <div className="max-w-md">
            <p className={`font-heading text-2xl sm:text-3xl ${ink}`}>
              <time dateTime={wedding.weddingDate}>{formatLongDate(wedding.weddingDate)}</time>
            </p>
            {wedding.venueName && <p className={`mt-2 text-lg ${quiet}`}>{wedding.venueName}</p>}
            <p className={`mt-4 text-base ${quiet}`}>
              {isHomeComing ? 'A homecoming, together with their families.' : 'Together with their families.'}
            </p>
          </div>

          <Button onClick={onRsvp} size="lg" className="w-full min-w-48 sm:w-auto">
            RSVP
          </Button>
        </m.div>
      </m.div>
    </section>
  );
}
