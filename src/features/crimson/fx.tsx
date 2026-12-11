'use client';

import { m, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { createContext, Fragment, useContext, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import styles from './crimson.module.css';

/*
 * Motion primitives for template 5. Everything here is transform / opacity
 * only, and every one of them renders its final state under
 * prefers-reduced-motion (CSS-driven loops are switched off in the module).
 */

/** Short buzz on supporting phones; a no-op elsewhere and for reduced-motion guests. */
export function haptic(pattern: number | number[]) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* some webviews throw instead of returning false */
  }
}

/**
 * True once the envelope has been opened. The invitation body mounts behind
 * the welcome screen, so entrance choreography waits for this instead of
 * playing out unseen.
 */
const OpenedContext = createContext(true);
export const OpenedProvider = OpenedContext.Provider;
export const useOpened = () => useContext(OpenedContext);

const EASE = [0.22, 1, 0.36, 1] as const;

interface RiseProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  x?: number;
  scale?: number;
  as?: 'div' | 'li' | 'p' | 'span';
  /** Wait for the envelope to open (hero only); others use scroll-into-view. */
  onOpen?: boolean;
}

/** Fade + rise (optionally from the side or scaled) when scrolled into view. */
export function Rise({ children, className, delay = 0, y = 22, x = 0, scale = 1, as = 'div', onOpen = false }: RiseProps) {
  const reduced = useReducedMotion();
  const opened = useOpened();
  const Component = m[as];
  if (reduced) {
    const Static = as;
    return <Static className={className}>{children}</Static>;
  }
  const hidden = { opacity: 0, y, x, scale };
  const shown = { opacity: 1, y: 0, x: 0, scale: 1 };
  const transition = { duration: 0.8, delay, ease: EASE };
  return onOpen ? (
    <Component className={className} initial={hidden} animate={opened ? shown : hidden} transition={transition}>
      {children}
    </Component>
  ) : (
    <Component className={className} initial={hidden} whileInView={shown} viewport={{ once: true, margin: '-48px' }} transition={transition}>
      {children}
    </Component>
  );
}

const letterVariants = {
  hidden: { opacity: 0, y: '0.55em', rotateX: -70 },
  show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.75, ease: EASE } },
};

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  /** Play when the envelope opens instead of when scrolled into view. */
  onOpen?: boolean;
}

/**
 * Letters rise in one after another. Words stay unbreakable so wrapping is
 * natural; screen readers get the plain text once, the animated copy is hidden.
 */
export function SplitText({ text, className, delay = 0, stagger = 0.04, onOpen = false }: SplitTextProps) {
  const reduced = useReducedMotion();
  const opened = useOpened();
  if (reduced) return <span className={className}>{text}</span>;

  const words = text.split(' ');
  const container = { hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } };
  const visual = words.map((word, wordIndex) => (
    <Fragment key={`${word}-${wordIndex}`}>
      <span className="inline-block whitespace-nowrap">
        {Array.from(word).map((char, charIndex) => (
          <m.span key={charIndex} variants={letterVariants} className="inline-block [transform-origin:50%_100%]">
            {char}
          </m.span>
        ))}
      </span>
      {wordIndex < words.length - 1 ? ' ' : null}
    </Fragment>
  ));

  return (
    <>
      <span className="sr-only">{text}</span>
      {onOpen ? (
        <m.span aria-hidden="true" className={cn('inline-block [perspective:600px]', className)} variants={container} initial="hidden" animate={opened ? 'show' : 'hidden'}>
          {visual}
        </m.span>
      ) : (
        <m.span
          aria-hidden="true"
          className={cn('inline-block [perspective:600px]', className)}
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-40px' }}
        >
          {visual}
        </m.span>
      )}
    </>
  );
}

/** A thin gold thread across the top of the screen that fills as you read. */
export function ScrollThread() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });
  const left = useTransform(scaleX, (value) => `${value * 100}%`);
  if (reduced) return null;
  return (
    <div aria-hidden="true" className={styles.thread}>
      <m.span className={styles.threadFill} style={{ scaleX }} />
      <m.span className={styles.threadHead} style={{ left }} />
    </div>
  );
}

const PETALS = Array.from({ length: 10 }, (_, index) => ({
  left: (index * 37 + 9) % 100,
  size: 0.55 + ((index * 5) % 7) * 0.09,
  duration: 15 + ((index * 3) % 9),
  delay: -((index * 2.7) % 17),
  drift: ((index % 2 === 0 ? 1 : -1) * (24 + ((index * 11) % 40))),
  tone: index % 3,
}));

/** Rose petals drifting down the whole page — deterministic, so SSR matches. */
export function Petals() {
  const reduced = useReducedMotion();
  if (reduced) return null;
  return (
    <div aria-hidden="true" className={styles.petals}>
      {PETALS.map((petal, index) => (
        <span
          key={index}
          className={styles.petal}
          data-tone={petal.tone}
          style={
            {
              '--left': `${petal.left}%`,
              '--size': `${petal.size}rem`,
              '--dur': `${petal.duration}s`,
              '--delay': `${petal.delay}s`,
              '--drift': `${petal.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

const HEART = 'M12 21 C 4 14.5, 2 10.5, 2 7.6 C 2 4.6, 4.4 2.5, 7 2.5 C 9 2.5, 11 3.6, 12 5.5 C 13 3.6, 15 2.5, 17 2.5 C 19.6 2.5, 22 4.6, 22 7.6 C 22 10.5, 20 14.5, 12 21 Z';

/**
 * One-shot burst of small hearts and sparkles from the centre of the nearest
 * positioned ancestor. Re-fires whenever `fireKey` changes (0 = never).
 */
export function Burst({ fireKey, count = 14, radius = 120 }: { fireKey: number; count?: number; radius?: number }) {
  const reduced = useReducedMotion();
  if (fireKey === 0 || reduced) return null;
  return (
    <span key={fireKey} aria-hidden="true" className={styles.burst}>
      {Array.from({ length: count }, (_, index) => {
        const angle = (index / count) * Math.PI * 2 + (index % 2) * 0.2;
        const reach = radius * (0.55 + ((index * 7) % 5) * 0.12);
        return (
          <svg
            key={index}
            viewBox="0 0 24 24"
            className={styles.burstItem}
            data-tone={index % 3}
            style={
              {
                '--dx': `${Math.round(Math.cos(angle) * reach)}px`,
                '--dy': `${Math.round(Math.sin(angle) * reach - 18)}px`,
                '--rot': `${(index % 2 ? 1 : -1) * (30 + index * 11)}deg`,
                '--delay': `${(index % 4) * 40}ms`,
                width: `${0.7 + (index % 3) * 0.28}rem`,
              } as CSSProperties
            }
          >
            {index % 4 === 3 ? <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" /> : <path d={HEART} fill="currentColor" />}
          </svg>
        );
      })}
    </span>
  );
}
