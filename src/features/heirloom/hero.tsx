'use client';

import type { WeddingInfo } from '@/domain/invite';
import { coupleNames, parentsLine } from '@/domain/invite-model';
import { MediaImage } from '@/components/media/media-image';
import { useNow } from '@/hooks/use-now';
import { countdownState, type CountdownParts } from '@/lib/countdown';
import { formatLongDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { CornerVine, Crest } from './ornaments';
import styles from './heirloom.module.css';

/**
 * The opening frame: families, both names with their parents, the couple's
 * photo fading into the linen, and a glass countdown resting on its edge.
 */
export function HeirloomHero({ wedding }: { wedding: WeddingInfo }) {
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const [first, second] = coupleNames(wedding);
  const [firstFather, secondFather] = isHomeComing
    ? [wedding.groomFatherName, wedding.brideFatherName]
    : [wedding.brideFatherName, wedding.groomFatherName];
  const [firstRole, secondRole] = isHomeComing ? ['Son of', 'Daughter of'] : ['Daughter of', 'Son of'];
  const photo = wedding.coverPhotoUrl ?? wedding.heroPhotoUrl;

  return (
    <section aria-labelledby="heirloom-names" className={styles.heroFrame}>
      <Crest className={styles.crest} />
      <CornerVine className={styles.cornerLeft} />
      <CornerVine className={styles.cornerRight} />

      <div className={cn(styles.column, 'relative text-center')}>
        <p className={styles.caps}>Together with our families</p>
        <h1 id="heirloom-names" className="mt-4">
          <Person name={first} role={firstRole} father={firstFather} />
          <span className={cn(styles.script, 'my-1 block text-[2.4rem]')}>
            &amp;
          </span>
          <Person name={second} role={secondRole} father={secondFather} />
        </h1>
        <p className={cn(styles.caps, 'mx-auto mt-6 max-w-[22ch] leading-loose')}>
          {isHomeComing ? 'Joyfully invite you to our homecoming' : 'Joyfully invite you to our wedding'}
        </p>
      </div>

      {photo && (
        <div className={cn(styles.heroPhoto, 'mx-auto mt-6 max-w-xl')}>
          <MediaImage src={photo} alt={`${first} and ${second}`} fill preload fetchPriority="high" sizes="(min-width: 640px) 36rem, 100vw" className="object-cover" />
        </div>
      )}

      <div className={cn(styles.column, 'relative', photo ? '-mt-16' : 'mt-10')}>
        <Countdown weddingDate={wedding.weddingDate} />
      </div>
    </section>
  );
}

function Person({ name, role, father }: { name: string; role: string; father: string | null }) {
  return (
    <span className="block">
      <span className={cn(styles.display, 'block text-[clamp(2rem,10vw,2.8rem)] tracking-[0.08em] [overflow-wrap:anywhere]')}>{name}</span>
      {father && (
        <>
          <span className={cn(styles.eyebrow, 'mt-1 block text-[0.62rem]')}>{role}</span>
          <span className={cn(styles.serifItalic, 'mt-0.5 block text-[1.05rem] text-muted-foreground')}>{parentsLine(father)}</span>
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
    return <p className={cn(styles.glassTile, styles.display, 'rounded-2xl py-6 text-center text-lg')}>Today is the day</p>;
  }

  return (
    <dl className="grid grid-cols-4 gap-2" aria-label={`Counting down to ${formatLongDate(weddingDate)}`}>
      {UNITS.map(({ key, label }) => {
        const value = state?.phase === 'upcoming' ? state.parts[key] : null;
        return (
          <div key={key} className={cn(styles.glassTile, 'flex flex-col-reverse items-center rounded-2xl px-1 py-4')}>
            <dt className={cn(styles.caps, 'text-[0.52rem] tracking-[0.1em]')}>{label}</dt>
            <dd className="flex flex-col items-center" aria-hidden={key === 'seconds' ? true : undefined}>
              <span className={cn(styles.display, 'text-[1.7rem] leading-none tabular-nums')}>{value === null ? '–' : String(value).padStart(2, '0')}</span>
              <span aria-hidden="true" className="mt-2 mb-1.5 h-px w-6 bg-ornament/60" />
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

/** "We are getting MARRIED · Dear …, you are warmly invited". */
export function HeirloomGreeting({ guestName, isHomeComing }: { guestName: string; isHomeComing: boolean }) {
  return (
    <div className={cn(styles.column, 'pt-16 text-center')}>
      <p className={cn(styles.script, 'text-[2.2rem]')}>{isHomeComing ? 'Welcome to our' : 'We are getting'}</p>
      <p className={cn(styles.display, 'mt-1 text-[clamp(1.8rem,8vw,2.3rem)] tracking-[0.22em]')}>{isHomeComing ? 'Homecoming' : 'Married'}</p>
      <p className={cn(styles.serifItalic, 'mt-8 text-[1.65rem] leading-snug text-balance [overflow-wrap:anywhere]')}>Dear {guestName},</p>
      <p className={cn(styles.caps, 'mx-auto mt-3 max-w-[24ch] leading-loose')}>You are warmly invited to celebrate with us</p>
    </div>
  );
}
