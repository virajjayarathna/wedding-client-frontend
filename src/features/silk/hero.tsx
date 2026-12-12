'use client';

import { m, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { CalendarDays, Camera, ChevronDown, Flower2, Gift, Heart, Music2, Send, VolumeX, type LucideIcon } from 'lucide-react';
import { useRef, useState, type CSSProperties } from 'react';
import type { WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { cn } from '@/lib/utils';
import { ArchCards, Envelope } from './envelope';
import { Gypsophila, InView, Medallion, Monogram, Rule, WaxSeal, monthDayYear, useSeen } from './ornaments';
import styles from './silk.module.css';

/**
 * The monogram bar that stays at the top. It is tall and clear over the hero,
 * then tightens into frosted paper once the guest scrolls; the music toggle
 * sits at its right when there is a track.
 */
export function SilkHeader({ names, music }: { names: [string, string]; music?: { playing: boolean; onToggle: () => void } }) {
  const { scrollY } = useScroll();
  const [compact, setCompact] = useState(false);
  useMotionValueEvent(scrollY, 'change', (value) => setCompact(value > 40));
  return (
    <header className={styles.header} data-compact={compact}>
      <a href="#home" className={styles.headerMark}>
        <Monogram names={names} />
        <span className="sr-only">, back to the top</span>
      </a>
      {music && (
        <button type="button" onClick={music.onToggle} aria-pressed={music.playing} aria-label="Background music" className={styles.headerSound} data-playing={music.playing}>
          {music.playing ? <Music2 className="size-[1.1rem]" aria-hidden="true" /> : <VolumeX className="size-[1.1rem]" aria-hidden="true" />}
        </button>
      )}
    </header>
  );
}

/** Longest single word in either name: what has to fit on one line. */
function longestWord(names: [string, string]): number {
  return Math.max(...names.flatMap((name) => name.split(/\s+/).map((word) => Array.from(word).length)));
}

/** Title size from the longest word, so no name breaks mid-word on a 320px phone. */
function nameSize(longest: number): string {
  if (longest > 12) return 'text-[clamp(1.6rem,7vw,2.1rem)]';
  if (longest > 8) return 'text-[clamp(2rem,9vw,2.7rem)]';
  return 'text-[clamp(2.6rem,12.5vw,3.6rem)]';
}

/**
 * The name, one letter at a time (for the rise), each word kept on one line;
 * read whole by screen readers. A very long word, or a script whose letters
 * join, is set whole instead, free to wrap anywhere.
 */
function Letters({ text, offset }: { text: string; offset: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  // Scripts that join letters (Sinhala, Tamil…) must never be cut apart.
  if (/[^\u0000-\u024F]/.test(text) || words.some((word) => Array.from(word).length > 14)) return <span className={styles.nameWhole}>{text}</span>;
  let count = offset;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => (
          <span key={wordIndex}>
            <span className={styles.word}>
              {Array.from(word).map((letter, index) => (
                <span key={index} className={styles.letter} style={{ '--l': count++ } as CSSProperties}>
                  {letter}
                </span>
              ))}
            </span>
            {wordIndex < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>
    </>
  );
}

/**
 * The first screen under the opening: the open envelope with its two arched
 * cards and a sprig of baby's breath, then the names in tall capitals with a
 * gold "and". As the guest scrolls, the cards slide further out of the
 * envelope while the whole picture drifts up and softens.
 */
export function SilkHero({ wedding, onRsvpHref = '#rsvp' }: { wedding: WeddingInfo; onRsvpHref?: string }) {
  const names = coupleNames(wedding);
  const [first, second] = names;
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const still = (from: number) => (reduced ? [from, from] : undefined);
  const paperY = useTransform(scrollYProgress, [0, 0.6], still(0) ?? [0, -46]);
  const paperRotate = useTransform(scrollYProgress, [0, 0.6], still(0) ?? [0, -5]);
  const sageY = useTransform(scrollYProgress, [0, 0.6], still(0) ?? [0, -26]);
  const sageRotate = useTransform(scrollYProgress, [0, 0.6], still(0) ?? [0, 6]);
  const artY = useTransform(scrollYProgress, [0, 1], still(0) ?? [0, 120]);
  const artScale = useTransform(scrollYProgress, [0, 1], still(1) ?? [1, 0.86]);
  const artOpacity = useTransform(scrollYProgress, [0.25, 0.85], still(1) ?? [1, 0.25]);
  const sprigRotate = useTransform(scrollYProgress, [0, 1], still(0) ?? [0, 14]);

  return (
    <section ref={ref} id="home" aria-labelledby="silk-names" className={styles.hero}>
      <m.div className={styles.heroArt} style={{ y: artY, scale: artScale, opacity: artOpacity }}>
        <m.span aria-hidden="true" className={styles.heroSprig} style={{ rotate: sprigRotate }}>
          <Gypsophila className={styles.gyp} />
        </m.span>
        <Envelope open className={styles.heroEnvelope}>
          <ArchCards
            names={names}
            weddingDate={wedding.weddingDate}
            paperStyle={{ y: paperY, rotate: paperRotate }}
            sageStyle={{ y: sageY, rotate: sageRotate }}
          />
        </Envelope>
        <span aria-hidden="true" className={styles.heroStamp}>
          <WaxSeal id="silk-hero-seal" className={styles.sealArt} />
        </span>
        <span aria-hidden="true" className={styles.heroPearls}>
          <i />
          <i />
          <i />
        </span>
      </m.div>

      <div className={styles.heroCopy}>
        <p className={cn(styles.eyebrow, styles.enter)} style={{ '--e': 0 } as CSSProperties}>
          Together with their families
        </p>
        <h1 id="silk-names" className={cn(styles.heroNames, nameSize(longestWord(names)))}>
          <span className="block">
            <Letters text={first} offset={0} />
          </span>
          <span className={styles.heroAnd}>and</span>
          <span className="block">
            <Letters text={second} offset={Array.from(first).length + 2} />
          </span>
        </h1>
        <p className={cn(styles.heroInvite, styles.enter)} style={{ '--e': 4 } as CSSProperties}>
          Invite you to celebrate their {isHomeComing ? 'homecoming' : 'wedding'}
        </p>
        <Rule className={cn(styles.enterRule, 'mt-6')} />
        <a href={onRsvpHref} className={cn(styles.pill, styles.heroPill, styles.enter)} style={{ '--e': 6 } as CSSProperties}>
          You’re invited
          <Heart className="size-4" aria-hidden="true" />
        </a>
        <a href="#explore" className={cn(styles.scrollCue, styles.enter)} style={{ '--e': 7 } as CSSProperties}>
          Scroll
          <ChevronDown className="size-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

interface Tile {
  href: string;
  over: string;
  title: string;
  note: string;
  icon: LucideIcon;
  tone?: 'sage';
}

/**
 * "explore our celebration": arched cards, two by two, each a shortcut to a
 * section. They grow up out of the page one after another, their icon rings
 * draw themselves, and they press in under the thumb.
 */
export function Explore({ wedding }: { wedding: WeddingInfo }) {
  const ref = useSeen<HTMLDivElement>();
  const reply = wedding.rsvpDeadline ? `Please reply by ${monthDayYear(wedding.rsvpDeadline)}` : 'We hope you can join us';
  const tiles: Tile[] = [
    ...(wedding.loveStory?.trim() ? [{ href: '#story', over: 'Our', title: 'Story', note: 'The journey of us', icon: Flower2 }] : []),
    { href: '#details', over: 'The', title: 'Details', note: wedding.ceremonyType === 'HOME_COMING' ? 'The homecoming' : 'Ceremony & celebration', icon: CalendarDays },
    { href: '#rsvp', over: 'Kindly', title: 'Rsvp', note: reply, icon: Send, tone: 'sage' },
    ...(wedding.galleryUrls.length > 0 ? [{ href: '#gallery', over: 'Photo', title: 'Gallery', note: 'Our precious moments', icon: Camera }] : []),
    { href: '#countdown', over: 'The', title: 'Day', note: 'Save the date', icon: Gift },
  ];

  return (
    <section id="explore" aria-labelledby="silk-explore" className={styles.section}>
      <InView as="header" className={styles.exploreTitle}>
        <p className={styles.exploreScript}>explore</p>
        <h2 id="silk-explore" className={styles.exploreCaps}>
          Our celebration
        </h2>
      </InView>
      <div ref={ref} className={cn(styles.tiles, tiles.length % 2 === 1 && styles.tilesOdd)}>
        {tiles.map(({ href, over, title, note, icon: Icon, tone }, index) => (
          <a key={href} href={href} className={cn(styles.tile, tone === 'sage' && styles.tileSage)} style={{ '--i': index } as CSSProperties}>
            <Medallion className={styles.tileIcon}>
              <Icon className="size-[1.15rem]" />
            </Medallion>
            <span className={styles.tileOver}>{over}</span>
            <span className={styles.tileTitle}>{title}</span>
            <span className={styles.tileNote}>{note}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
