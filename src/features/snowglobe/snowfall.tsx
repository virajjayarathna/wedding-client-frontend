'use client';

import { useEffect, useRef } from 'react';
import styles from './snowglobe.module.css';

/** How hard it is blowing right now: 0 is a still night, 1 is a shaken globe. */
let wind = 0;

/** Shake the globe: the snow on the page whirls, then settles again. */
export function gust(): void {
  wind = 1;
}

interface Flake {
  x: number;
  y: number;
  /** Depth: 0 far, 1 near. Sets size, speed and how much scrolling moves it. */
  z: number;
  phase: number;
}

/** Wraps `value` into [-8, size + 8), so nothing pops in or out on screen. */
function wrap(value: number, size: number): number {
  const span = size + 16;
  return ((((value + 8) % span) + span) % span) - 8;
}

/**
 * The snow that falls over the whole invitation, opening screen included.
 * One small canvas (about 40 soft dots), so it costs the same however long
 * the page is. Scrolling drags near flakes more than far ones. Stops in a
 * hidden tab; never starts under reduced motion.
 */
export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let scroll = window.scrollY;
    let flakes: Flake[] = [];

    const resize = () => {
      // Phone browsers resize on every URL-bar slide: keep the flakes, and
      // only reseed when the width changes.
      const reseed = canvas.clientWidth !== width;
      width = canvas.width = canvas.clientWidth;
      height = canvas.height = canvas.clientHeight;
      context.fillStyle = 'white';
      if (!reseed) return;
      const count = Math.min(54, Math.round((width * height) / 8500));
      flakes = Array.from({ length: count }, () => ({ x: Math.random() * width, y: Math.random() * height, z: Math.random() ** 2, phase: Math.random() * 7 }));
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      wind *= Math.exp(-dt * 0.9);
      const scrolled = Math.max(-60, Math.min(60, window.scrollY - scroll));
      scroll = window.scrollY;

      context.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        const { z } = flake;
        flake.phase += dt * (0.6 + wind * 6);
        flake.x = wrap(flake.x + dt * (Math.sin(flake.phase) * (12 + 14 * z) + wind * Math.cos(flake.phase * 1.7) * 620 * (0.4 + z)), width);
        flake.y = wrap(flake.y + dt * (16 + 46 * z + wind * Math.sin(flake.phase * 1.3) * 480) - scrolled * (0.06 + 0.22 * z), height);
        context.globalAlpha = 0.28 + 0.5 * z;
        context.beginPath();
        context.arc(flake.x, flake.y, 0.9 + 2.3 * z, 0, 7);
        context.fill();
      }
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    resize();
    start();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', start);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', start);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={styles.snowfall} />;
}
