'use client';

import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useRef, type CSSProperties } from 'react';
import type { WeddingInfo } from '@/domain/invite';
import { coupleNames, parentsLine } from '@/domain/invite-model';
import { formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Corners, Divider, InView, OrdinalDate } from './ornaments';
import styles from './enchanted.module.css';

/** Title size for the longer name, so neither breaks mid-word on a 320px phone. */
function nameSize(longest: number): string {
  if (longest > 18) return 'text-[clamp(1.9rem,8.5vw,2.5rem)]';
  if (longest > 10) return 'text-[clamp(2.5rem,11.5vw,3.4rem)]';
  return 'text-[clamp(3.1rem,15vw,4.4rem)]';
}

/**
 * The first page under the light: a gold double rule around the screen, the
 * occasion in tracked capitals, the names in italic, then the date, time and
 * place. Everything enters once the door has opened (`.root[data-opened]`),
 * then drifts up and fades as the guest starts to scroll.
 */
export function EnchantedHero({ wedding }: { wedding: WeddingInfo }) {
  const [first, second] = coupleNames(wedding);
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [0, -90]);
  const opacity = useTransform(scrollYProgress, [0, 0.75], reduced ? [1, 1] : [1, 0]);
  const venue = [wedding.venueName, wedding.venueAddress?.split('\n').at(-1)].filter(Boolean).join(', ');

  return (
    <section ref={ref} id="home" aria-labelledby="enchanted-names" className={styles.hero}>
      <span aria-hidden="true" className={styles.heroRule} />
      <m.div className={styles.heroCopy} style={{ y, opacity }}>
        <p className={cn(styles.eyebrow, styles.enter, 'max-w-[22rem]')} style={{ '--e': 0 } as CSSProperties}>
          {isHomeComing ? 'The homecoming reception of' : 'The wedding celebration of'}
        </p>
        <Divider className={cn(styles.enterDivider, 'mt-6')} />
        <h1 id="enchanted-names" className={cn(styles.heroNames, nameSize(Math.max(first.length, second.length)))}>
          <span className={cn(styles.enterName, 'block [overflow-wrap:anywhere]')}>{first}</span>
          <span className={cn(styles.heroAmp, styles.enterAmp)}>&amp;</span>
          <span className={cn(styles.enterName, styles.enterNameLate, 'block [overflow-wrap:anywhere]')}>{second}</span>
        </h1>
        <Divider className={cn(styles.enterDivider, styles.enterDividerLate)} />
        <p className={cn(styles.tagline, styles.enter)} style={{ '--e': 5 } as CSSProperties}>
          A celebration of love, family and new beginnings
        </p>
        <OrdinalDate iso={wedding.weddingDate} className={cn(styles.heroDate, styles.enter)} />
        <p className={cn(styles.heroTime, styles.enter)} style={{ '--e': 7 } as CSSProperties}>
          {formatTime(wedding.weddingDate)}
        </p>
        {venue && (
          <p className={cn(styles.heroVenue, styles.enter)} style={{ '--e': 8 } as CSSProperties}>
            {venue}
          </p>
        )}
      </m.div>
      <a href="#welcome" className={styles.scrollCue}>
        <span className="sr-only">Read the invitation</span>
        <ChevronDown className="size-5" aria-hidden="true" />
      </a>
    </section>
  );
}

/** A note to this guest from the couple and their families, on a frosted card. */
export function Letter({ wedding, guestName }: { wedding: WeddingInfo; guestName: string }) {
  const [first, second] = coupleNames(wedding);
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const occasion = isHomeComing ? 'homecoming reception' : 'wedding';
  const fathers = isHomeComing ? [wedding.groomFatherName, wedding.brideFatherName] : [wedding.brideFatherName, wedding.groomFatherName];
  const [firstParents, secondParents] = fathers.map((father) => (father ? parentsLine(father) : null));

  return (
    <section id="welcome" aria-labelledby="enchanted-letter" className={styles.section}>
      <InView className={cn(styles.card, styles.cardRise, 'px-7 pt-10 pb-9 text-center')}>
        <Corners />
        <p className={styles.eyebrow}>With joyful hearts</p>
        <h2 id="enchanted-letter" className={cn(styles.cardTitle, 'mt-3 [overflow-wrap:anywhere]')}>
          Dear {guestName},
        </h2>
        <Divider className="mt-4" />
        <p className={cn(styles.prose, 'mt-5')}>
          {firstParents && secondParents ? (
            <>
              {firstParents} and {secondParents} request the pleasure of your company at the {occasion} of {first} and {second}.
            </>
          ) : (
            <>Together with our families, we would be honoured to have you with us at our {occasion}.</>
          )}
        </p>
        <p className={cn(styles.prose, styles.muted, 'mt-3')}>Your presence would make our day complete.</p>
      </InView>
    </section>
  );
}
