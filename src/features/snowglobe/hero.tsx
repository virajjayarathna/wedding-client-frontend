import Image from 'next/image';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import type { WeddingInfo } from '@/domain/invite';
import { coupleNames, parentsLine } from '@/domain/invite-model';
import { Reveal } from '@/components/layout/reveal';
import { formatLongDate, formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Flake, PINE_SRC, SCENE_SRC, SnowCap } from './ornaments';
import styles from './snowglobe.module.css';

/** Script size for the longer of the two names, so neither breaks mid-word on a 320px phone. */
function nameSize(longest: number): string {
  if (longest > 16) return 'text-[clamp(1.75rem,8vw,2.4rem)]';
  if (longest > 9) return 'text-[clamp(2.6rem,12.5vw,3.75rem)]';
  return 'text-[clamp(3.4rem,17vw,5rem)]';
}

/**
 * Inside the globe: the valley fills the first screen, the names sit in its
 * sky, and two pines stand so close to the lens that they swing out of the
 * way as the guest arrives.
 */
export function SnowglobeHero({ wedding }: { wedding: WeddingInfo }) {
  const [first, second] = coupleNames(wedding);
  const longDate = formatLongDate(wedding.weddingDate);
  const [weekday, day, month, year] = longDate.split(/,?\s+/);

  return (
    <section id="home" aria-labelledby="snowglobe-names" className={styles.hero}>
      <div className={styles.picture}>
        <Image
          src={SCENE_SRC}
          alt="A couple walking hand in hand up a lantern-lit path to a small chapel, in a snowy valley at night"
          fill
          preload
          sizes="(min-width: 30rem) 34rem, 115vw"
          className={styles.pictureImage}
        />
      </div>
      <div aria-hidden="true" className={styles.lens}>
        <Image src={PINE_SRC} alt="" width={460} height={1000} sizes="16rem" className={cn(styles.heroPine, styles.pineLeft)} />
        <Image src={PINE_SRC} alt="" width={460} height={1000} sizes="16rem" className={cn(styles.heroPine, styles.pineRight)} />
      </div>

      <div className={styles.heroCopy}>
        <h1 id="snowglobe-names" className={cn(styles.script, nameSize(Math.max(first.length, second.length)), 'leading-[1.08] [overflow-wrap:anywhere]')}>
          <span className={cn(styles.enter, 'block')}>{first}</span>{' '}
          <span className={cn(styles.enter, 'block')}>
            <span className={cn(styles.accent, 'mr-[0.1em] text-[0.8em]')}>&amp;</span> {second}
          </span>
        </h1>
      </div>

      <div className={styles.heroFoot}>
        <time dateTime={wedding.weddingDate} className={styles.dateRow}>
          <span className="sr-only">{longDate}</span>
          <span aria-hidden="true">{weekday}</span>
          <span aria-hidden="true" className={styles.dateDay}>
            {day}
          </span>
          <span aria-hidden="true">
            {month} {year}
          </span>
        </time>
        <p className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[1.0625rem]">
          <span className="inline-flex items-center gap-2">
            <Clock className={cn(styles.accent, 'size-4 shrink-0')} aria-hidden="true" />
            {formatTime(wedding.weddingDate)}
          </span>
          {wedding.venueName && (
            <span className="inline-flex min-w-0 items-center gap-2">
              <MapPin className={cn(styles.accent, 'size-4 shrink-0')} aria-hidden="true" />
              <span className="min-w-0 [overflow-wrap:anywhere]">{wedding.venueName}</span>
            </span>
          )}
        </p>
        <a href="#rsvp" className={cn(styles.primary, 'mt-2 px-9')}>
          Reply now
          <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

/** A short letter to this guest, on a card the snow has started to settle on. */
export function Letter({ wedding, guestName }: { wedding: WeddingInfo; guestName: string }) {
  const [first, second] = coupleNames(wedding);
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const occasion = isHomeComing ? 'homecoming' : 'wedding';
  const fathers = isHomeComing ? [wedding.groomFatherName, wedding.brideFatherName] : [wedding.brideFatherName, wedding.groomFatherName];
  const [firstParents, secondParents] = fathers.map((father) => (father ? parentsLine(father) : null));

  return (
    <section aria-labelledby="snowglobe-letter" className={cn(styles.section, 'pt-4')}>
      <div className={styles.column}>
        <Reveal>
          <div className={cn(styles.card, 'px-7 pt-12 pb-10 text-center')}>
            <SnowCap />
            <h2 id="snowglobe-letter" className={cn(styles.script, 'text-[clamp(2rem,9.5vw,2.6rem)] [overflow-wrap:anywhere]')}>
              Dear {guestName},
            </h2>
            <Flake className={cn(styles.accent, 'mx-auto mt-4 size-5')} />
            <p className="mt-5 text-[1.0625rem] leading-[1.75]">
              {firstParents && secondParents ? (
                <>
                  {firstParents} and {secondParents} invite you to celebrate the {occasion} of {first} and {second}.
                </>
              ) : (
                <>Together with our families, we invite you to celebrate our {occasion}.</>
              )}
            </p>
            <p className="mt-4 text-[1.0625rem] leading-[1.75] text-muted-foreground">It would mean so much to have you there with us.</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
