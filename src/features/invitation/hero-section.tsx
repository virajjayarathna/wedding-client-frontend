'use client';

import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useRef } from 'react';
import type { WeddingInfo } from '@/domain/invite';
import { MediaImage } from '@/components/media/media-image';
import { Button } from '@/components/ui/button';
import { formatDotDate, formatLongDate } from '@/lib/format';
import { coupleNames } from '@/domain/invite-model';

interface HeroSectionProps {
  wedding: WeddingInfo;
  onRsvp: () => void;
}

/**
 * Full-bleed opening frame. The cover photo sits under a fixed black scrim
 * (copy here is always light-on-photo, whatever the theme), with the couple's
 * names in the script face — the single largest piece of type on the page.
 * Without a cover photo it falls back to a quiet paper panel in theme colours.
 */
export function HeroSection({ wedding, onRsvp }: HeroSectionProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', reduced ? '0%' : '18%']);
  const [first, second] = coupleNames(wedding);
  const hasPhoto = Boolean(wedding.coverPhotoUrl);
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] items-end justify-center overflow-hidden pb-[max(6rem,env(safe-area-inset-bottom))] sm:items-center sm:pb-0"
    >
      {hasPhoto ? (
        <>
          <motion.div style={{ y: photoY }} className="absolute inset-0 -z-20 scale-110">
            <MediaImage
              src={wedding.coverPhotoUrl ?? ''}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </motion.div>
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-b from-black/35 via-black/25 to-black/75"
          />
        </>
      ) : (
        <div aria-hidden="true" className="paper-texture absolute inset-0 -z-10 bg-surface" />
      )}

      <motion.div
        initial={reduced ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className={`relative mx-auto flex max-w-3xl flex-col items-center px-6 text-center ${hasPhoto ? 'text-white' : 'text-foreground'}`}
      >
        <p className={`eyebrow mb-6 ${hasPhoto ? 'text-white/85' : ''}`}>
          {isHomeComing ? 'Together with their families · Homecoming' : 'Together with their families'}
        </p>

        <h1 id="hero-title" className={`display-script text-[clamp(3.5rem,15vw,7.5rem)] ${hasPhoto ? 'text-white' : 'text-foreground'}`}>
          <span className="block">{first}</span>
          <span className={`my-1 block font-heading text-[0.32em] italic ${hasPhoto ? 'text-white/80' : 'text-primary-ink'}`}>&amp;</span>
          <span className="block">{second}</span>
        </h1>

        <div aria-hidden="true" className={`mt-8 h-px w-24 ${hasPhoto ? 'bg-white/50' : 'hairline-x'}`} />

        <p className={`mt-6 font-heading text-lg tracking-[0.2em] sm:text-xl ${hasPhoto ? 'text-white/90' : 'text-foreground'}`}>
          <time dateTime={wedding.weddingDate}>
            <span className="sr-only">{formatLongDate(wedding.weddingDate)}</span>
            <span aria-hidden="true">{formatDotDate(wedding.weddingDate)}</span>
          </time>
        </p>
        {wedding.venueName && (
          <p className={`mt-2 text-sm tracking-wide ${hasPhoto ? 'text-white/80' : 'text-muted-foreground'}`}>{wedding.venueName}</p>
        )}

        <Button
          onClick={onRsvp}
          size="lg"
          variant={hasPhoto ? 'outline' : 'default'}
          className={`mt-10 min-w-48 ${hasPhoto ? 'border-white/60 bg-white/10 text-white hover:border-white hover:bg-white/20' : ''}`}
        >
          RSVP
        </Button>
      </motion.div>

      <a
        href="#invitation"
        aria-label="Scroll to the invitation"
        className={`absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 hidden -translate-x-1/2 rounded-full p-2 sm:block ${hasPhoto ? 'text-white/80' : 'text-muted-foreground'}`}
      >
        <ChevronDown className={`size-6 ${reduced ? '' : 'animate-bounce'}`} aria-hidden="true" />
      </a>
    </section>
  );
}
