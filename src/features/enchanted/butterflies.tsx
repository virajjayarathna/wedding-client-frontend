'use client';

import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import { ButterflyArt, type WingTone } from './ornaments';
import styles from './enchanted.module.css';

/** Fired by the footer's "Set the butterflies free": a flock bursts from that point. */
const RELEASE_EVENT = 'enchanted:release';

export function releaseButterflies(x: number, y: number) {
  window.dispatchEvent(new CustomEvent(RELEASE_EVENT, { detail: { x, y } }));
}

const TONES: readonly WingTone[] = ['red', 'ember', 'red', 'rose', 'ember', 'red', 'rose', 'red'];

/** Signed shortest turn from one heading to another, in radians. */
function turn(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

interface Flier {
  x: number;
  y: number;
  heading: number;
  speed: number;
  size: number;
  phase: number;
  /** Seconds left resting with the wings slowly opening and closing. */
  rest: number;
  /** Seconds until the next rest. */
  until: number;
}

interface ButterfliesProps {
  count: number;
  /** `fixed` = over the whole screen and swept by scrolling; `contained` = inside its parent. */
  mode: 'fixed' | 'contained';
  className?: string;
  /** Only on the invitation layer: listens for `releaseButterflies`. */
  releasable?: boolean;
}

/**
 * Red butterflies wandering over the page. Positions are written straight to
 * each element's transform from one requestAnimationFrame loop, so nothing
 * re-renders while they fly. They drift with the scroll, now and then settle
 * and slowly fan their wings, and never take a tap (pointer-events: none).
 * The markup is the same on server and client; the loop starts after
 * hydration, and not at all under reduced motion (they stay hidden).
 */
export function Butterflies({ count, mode, className, releasable = false }: ButterfliesProps) {
  const reduced = useReducedMotion();
  const layerRef = useRef<HTMLDivElement>(null);
  const [bursts, setBursts] = useState<Array<{ id: number; x: number; y: number }>>([]);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || reduced) return;
    const nodes = Array.from(layer.querySelectorAll<HTMLElement>('[data-flier]'));
    let width = layer.clientWidth;
    let height = layer.clientHeight;
    let seed = 7;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const fliers: Flier[] = nodes.map((_, index) => ({
      x: random() * width,
      y: random() * height,
      heading: random() * Math.PI * 2,
      speed: 26 + random() * 30,
      size: 0.75 + random() * 0.6 - (index % 3 === 0 ? 0.15 : 0),
      phase: random() * 100,
      rest: 0,
      until: 3 + random() * 8,
    }));

    let lastScroll = window.scrollY;
    let last = performance.now();
    let frame = 0;
    const onResize = () => {
      width = layer.clientWidth;
      height = layer.clientHeight;
    };
    window.addEventListener('resize', onResize);

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const scrolled = mode === 'fixed' ? window.scrollY - lastScroll : 0;
      lastScroll = window.scrollY;
      fliers.forEach((flier, index) => {
        const node = nodes[index];
        if (!node) return;
        flier.phase += dt;
        if (flier.rest > 0) {
          flier.rest -= dt;
          if (flier.rest <= 0) node.dataset.resting = 'false';
        } else {
          flier.until -= dt;
          if (flier.until <= 0) {
            flier.rest = 1.6 + random() * 2.6;
            flier.until = 5 + random() * 9;
            node.dataset.resting = 'true';
          }
          // Wander: a slow sway on the heading, plus a pull back from the edges.
          flier.heading += Math.sin(flier.phase * 1.3 + index) * 1.6 * dt + (random() - 0.5) * 0.9 * dt;
          const margin = 36;
          if (flier.x < margin) flier.heading += turn(flier.heading, 0) * 2.6 * dt;
          if (flier.x > width - margin) flier.heading += turn(flier.heading, Math.PI) * 2.6 * dt;
          if (mode === 'contained' && flier.y < margin) flier.heading += turn(flier.heading, Math.PI / 2) * 2.6 * dt;
          if (mode === 'contained' && flier.y > height - margin) flier.heading += turn(flier.heading, -Math.PI / 2) * 2.6 * dt;
          const lift = Math.sin(flier.phase * 7 + index) * 18; // the bob of each wingbeat
          flier.x += Math.cos(flier.heading) * flier.speed * dt;
          flier.y += Math.sin(flier.heading) * flier.speed * dt + lift * dt;
        }
        // Swept a little by the page as it moves (fixed layer only).
        flier.y -= scrolled * 0.35;
        if (flier.x < -40) flier.x = width + 30;
        if (flier.x > width + 40) flier.x = -30;
        if (flier.y < -50) flier.y = height + 40;
        if (flier.y > height + 50) flier.y = -40;
        const tilt = flier.rest > 0 ? 0 : Math.cos(flier.heading) * 18;
        node.style.transform = `translate3d(${flier.x.toFixed(1)}px, ${flier.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg) scale(${flier.size.toFixed(2)})`;
      });
      frame = requestAnimationFrame(step);
    };
    layer.dataset.flying = 'true';
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      delete layer.dataset.flying;
    };
  }, [reduced, mode]);

  useEffect(() => {
    if (!releasable || reduced) return;
    let id = 0;
    const timers: number[] = [];
    const onRelease = (event: Event) => {
      const { x, y } = (event as CustomEvent<{ x: number; y: number }>).detail;
      const burst = { id: ++id, x, y };
      setBursts((current) => [...current, burst]);
      timers.push(window.setTimeout(() => setBursts((current) => current.filter((item) => item.id !== burst.id)), 3400));
    };
    window.addEventListener(RELEASE_EVENT, onRelease);
    return () => {
      window.removeEventListener(RELEASE_EVENT, onRelease);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [releasable, reduced]);

  return (
    <div ref={layerRef} aria-hidden="true" className={cn(styles.flock, mode === 'fixed' ? styles.flockFixed : styles.flockContained, className)}>
      {Array.from({ length: count }, (_, index) => (
        <span key={index} data-flier="" className={styles.flier} style={{ '--flap': `${0.18 + (index % 4) * 0.035}s` } as CSSProperties}>
          <ButterflyArt tone={TONES[index % TONES.length]} />
        </span>
      ))}
      {bursts.map((burst) => (
        <span key={burst.id} className={styles.burst} style={{ left: burst.x, top: burst.y }}>
          {Array.from({ length: 12 }, (_, index) => {
            const angle = (index / 12) * Math.PI * 2 + (index % 2) * 0.3;
            const distance = 140 + (index % 4) * 55;
            return (
              <span
                key={index}
                className={styles.burstFlier}
                style={
                  {
                    '--dx': `${Math.cos(angle) * distance}px`,
                    '--dy': `${Math.sin(angle) * distance - 160}px`,
                    '--delay': `${(index % 5) * 60}ms`,
                    '--flap': `${0.15 + (index % 3) * 0.03}s`,
                  } as CSSProperties
                }
              >
                <ButterflyArt tone={TONES[index % TONES.length]} />
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
}
