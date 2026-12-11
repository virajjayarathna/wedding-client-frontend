import Image from 'next/image';
import type { WeddingInfo } from '@/domain/invite';
import { coupleNames, parentsLine } from '@/domain/invite-model';
import { Reveal } from '@/components/layout/reveal';
import { formatLongDate, formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Cameo, Fireflies, SCENE_SRC } from './ornaments';
import styles from './lantern.module.css';

/**
 * The painting fills the screen and the bride's gown dissolves into the page,
 * where the names and the date sit on plain background. The copy brings its
 * own fade, so it stays readable however tall the names make it.
 */
export function LanternHero({ wedding }: { wedding: WeddingInfo }) {
  const [first, second] = coupleNames(wedding);
  const long = Math.max(first.length, second.length) > 12;

  return (
    <section id="lantern-hero" aria-labelledby="lantern-names" className={styles.hero}>
      <div className={styles.picture}>
        <Image
          src={SCENE_SRC}
          alt="Painting of a bride and groom under a floral arch hung with lanterns, beside a lake at sunset"
          fill
          preload
          fetchPriority="high"
          sizes="(min-width: 30rem) 45rem, 150vw"
          className={styles.pictureImage}
        />
      </div>
      <Fireflies className="bottom-1/2" />

      <div className={styles.heroCopy}>
        <h1
          id="lantern-names"
          className={cn(styles.display, long ? 'text-[clamp(1.9rem,9vw,2.5rem)]' : 'text-[clamp(3rem,15vw,4.25rem)]', 'leading-[1.05] [overflow-wrap:anywhere]')}
        >
          <span className={cn(styles.enter, 'block')}>{first}</span>{' '}
          <span className={cn(styles.enter, 'block pb-1 text-right')}>
            <span className="text-primary-ink">&amp;</span> {second}
          </span>
        </h1>
        <div className={cn(styles.enter, 'mt-5 flex items-baseline justify-between gap-4 border-t border-ornament/50 pt-4 text-[0.95rem]')}>
          <time dateTime={wedding.weddingDate} className="font-medium">
            {formatLongDate(wedding.weddingDate)}
          </time>
          <span className="shrink-0 text-muted-foreground">{formatTime(wedding.weddingDate)}</span>
        </div>
        {wedding.venueName && <p className={cn(styles.enter, 'mt-1 text-[0.95rem] text-muted-foreground [overflow-wrap:anywhere]')}>{wedding.venueName}</p>}
      </div>
    </section>
  );
}

/** A short letter to this guest; its lines run around an oval of roses from the painting. */
export function Letter({ wedding, guestName }: { wedding: WeddingInfo; guestName: string }) {
  const [first, second] = coupleNames(wedding);
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const occasion = isHomeComing ? 'homecoming' : 'wedding';
  const fathers = isHomeComing ? [wedding.groomFatherName, wedding.brideFatherName] : [wedding.brideFatherName, wedding.groomFatherName];
  const [firstParents, secondParents] = fathers.map((father) => (father ? parentsLine(father) : null));

  return (
    <section aria-labelledby="lantern-letter" className={styles.letter}>
      <Cameo detail="roses" className={styles.letterCameo} />
      <h2 id="lantern-letter" className={cn(styles.display, 'text-[clamp(1.75rem,8vw,2.2rem)] [overflow-wrap:anywhere]')}>
        Dear {guestName},
      </h2>
      <p className="mt-5 text-[1.0625rem] leading-[1.75]">
        {firstParents && secondParents ? (
          <>
            {firstParents} and {secondParents} invite you to celebrate the {occasion} of {first} and {second}.
          </>
        ) : (
          <>Together with our families, we invite you to celebrate our {occasion}.</>
        )}
      </p>
      <Reveal>
        <p className="mt-4 text-[1.0625rem] leading-[1.75]">It would mean so much to have you there with us.</p>
      </Reveal>
    </section>
  );
}
