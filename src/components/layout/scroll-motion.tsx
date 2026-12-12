'use client';

import { m, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { cn } from '@/lib/utils';

/**
 * A hairline across the top of the screen that fills as the guest reads down
 * the page. Decorative: the scrollbar already says where they are.
 */
export function ScrollProgress({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  if (reduced) return null;
  return (
    <m.div
      aria-hidden="true"
      className={cn('pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] origin-left bg-ornament', className)}
      style={{ scaleX }}
    />
  );
}

/**
 * A vertical thread that draws itself down its container as the container
 * scrolls through the screen. Place it inside a `relative` box; it fills the
 * box's height at the given left offset.
 */
export function ScrollThread({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 55%'] });
  const scaleY = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [0, 1]);
  return (
    <span ref={ref} aria-hidden="true" className={cn('pointer-events-none absolute inset-y-0 w-px bg-border', className)}>
      <m.span className="absolute inset-0 origin-top bg-ornament" style={{ scaleY }} />
    </span>
  );
}
