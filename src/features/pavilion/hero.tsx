'use client';

import { useReducedMotion } from 'framer-motion';
import type { WeddingInfo } from '@/domain/invite';
import { coupleNames, parentsLine } from '@/domain/invite-model';
import { MediaImage } from '@/components/media/media-image';
import { Reveal } from '@/components/layout/reveal';
import { useNow } from '@/hooks/use-now';
import { countdownState, type CountdownParts } from '@/lib/countdown';
import { formatLongDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Lotus, LotusDivider, OilLamp } from './ornaments';
import styles from './pavilion.module.css';

/**
 * The opening page: families, both names with their parents, the couple
 * framed in a gilded Kandyan arch between two brass oil lamps, and a ruled
 * countdown band beneath like the foot of a printed card.
 */
export function PavilionHero({ wedding }: { wedding: WeddingInfo }) {
  const reduced = useReducedMotion();
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const [first, second] = coupleNames(wedding);
  const [firstFather, secondFather] = isHomeComing
    ? [wedding.groomFatherName, wedding.brideFatherName]
    : [wedding.brideFatherName, wedding.groomFatherName];
  const [firstRole, secondRole] = isHomeComing ? ['Son of', 'Daughter of'] : ['Daughter of', 'Son of'];
  const photo = wedding.coverPhotoUrl ?? wedding.heroPhotoUrl;

  return (
    <section aria-labelledby="pavilion-names" className={styles.hero}>
      <div className={styles.column}>
        <p className={styles.eyebrow}>Together with our families</p>
        <h1 id="pavilion-names" className="mt-5">
          <Person name={first} role={firstRole} father={firstFather} />
          <span className={cn(styles.script, 'my-2 block text-[2.8rem]')}>&amp;</span>
          <Person name={second} role={secondRole} father={secondFather} />
        </h1>
        <LotusDivider className="mt-7" />
        <p className={cn(styles.italic, 'mx-auto mt-5 max-w-[26ch] text-[1.2rem] leading-snug text-muted-foreground')}>
          {isHomeComing ? 'request the pleasure of your company at our homecoming' : 'request the pleasure of your company at our wedding'}
        </p>
      </div>

      <div className={styles.archWrap}>
        <Lotus className={styles.archCrest} />
        <div className={styles.archFrame}>
          <div className={styles.archInner}>
            {photo ? (
              <MediaImage src={photo} alt={`${first} and ${second}`} fill preload fetchPriority="high" sizes="(min-width: 640px) 20rem, 78vw" className="object-cover" />
            ) : (
              <div className={styles.archEmpty}>
                <Lotus className="w-24" />
              </div>
            )}
          </div>
        </div>
        <OilLamp className={cn(styles.lamp, styles.lampLeft)} flicker={!reduced} />
        <OilLamp className={cn(styles.lamp, styles.lampRight)} flicker={!reduced} />
      </div>

      <div className={styles.column}>
        <Countdown weddingDate={wedding.weddingDate} />
      </div>
    </section>
  );
}

function Person({ name, role, father }: { name: string; role: string; father: string | null }) {
  return (
    <span className="block">
      <span className={cn(styles.display, 'block text-[clamp(2.6rem,13vw,3.6rem)] [overflow-wrap:anywhere]')}>{name}</span>
      {father && (
        <>
          <span className={cn(styles.caps, 'mt-2 block text-[0.62rem]')}>{role}</span>
          <span className={cn(styles.italic, 'mt-0.5 block text-[1.1rem] text-muted-foreground')}>{parentsLine(father)}</span>
        </>
      )}
    </span>
  );
}

const UNITS: ReadonlyArray<{ key: keyof CountdownParts; label: string }> = [
  { key: 'days', label: 'Days' },
  { key: 'hours', label: 'Hours' },
  { key: 'minutes', label: 'Minutes' },
  { key: 'seconds', label: 'Seconds' },
];

function Countdown({ weddingDate }: { weddingDate: string }) {
  const now = useNow();
  const state = now === null ? null : countdownState(weddingDate, now);
  if (state?.phase === 'past') return null;
  if (state?.phase === 'today') {
    return (
      <p className={cn(styles.countBand, styles.script, 'text-center text-[2.4rem]')}>Today is the day</p>
    );
  }

  return (
    <div className={styles.countBand}>
      <p className={cn(styles.eyebrow, 'mb-3 text-center text-[0.62rem]')}>Counting the days</p>
      <dl className="grid grid-cols-4" aria-label={`Counting down to ${formatLongDate(weddingDate)}`}>
        {UNITS.map(({ key, label }) => {
          const value = state?.phase === 'upcoming' ? state.parts[key] : null;
          return (
            <div key={key} className={cn(styles.countCell, 'flex flex-col-reverse items-center gap-1 px-1')}>
              <dt className={cn(styles.caps, 'text-[0.56rem] tracking-[0.16em]')}>{label}</dt>
              <dd aria-hidden={key === 'seconds' ? true : undefined} className={cn(styles.display, 'text-[2.2rem] leading-none tabular-nums')}>
                {value === null ? '–' : String(value).padStart(2, '0')}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

/** "Dear …" — the personal line between the hero and the date card. */
export function PavilionGreeting({ guestName, isHomeComing }: { guestName: string; isHomeComing: boolean }) {
  return (
    <Reveal className={cn(styles.column, 'pt-20 text-center')}>
      <p className={cn(styles.script, 'text-[2.5rem]')}>{isHomeComing ? 'Welcome home' : 'With joy in our hearts'}</p>
      <p className={cn(styles.italic, 'mt-6 text-[1.75rem] leading-snug text-balance [overflow-wrap:anywhere]')}>Dear {guestName},</p>
      <p className={cn(styles.caps, 'mx-auto mt-4 max-w-[26ch] leading-loose')}>
        {isHomeComing ? 'Come celebrate the newlyweds’ homecoming with us' : 'You are warmly invited to share in our celebration'}
      </p>
    </Reveal>
  );
}
