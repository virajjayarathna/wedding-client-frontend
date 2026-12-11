'use client';

import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: 'div' | 'li' | 'article';
}

/**
 * Fade + short rise the first time content scrolls into view. One motion
 * vocabulary for the whole page.
 *
 * Content is visible in the server HTML and stays visible unless this runs:
 * with scripting off, or under reduced motion, nothing is ever hidden. Only
 * after hydration, and only for blocks still below the fold, does it set
 * `data-reveal="hidden"` and then `"shown"` (styles in globals.css). The
 * attribute is written straight to the DOM, so the server and client render
 * the same markup and there is nothing to mismatch on hydration.
 */
export function Reveal({ children, className, delay = 0, as = 'div' }: RevealProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || reduced) return;
    // Already on screen (or above it) when it mounts: leave it as it is.
    if (element.getBoundingClientRect().top < window.innerHeight) return;

    element.dataset.reveal = 'hidden';
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        element.dataset.reveal = 'shown';
        observer.disconnect();
      },
      { rootMargin: '0px 0px -64px 0px' },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      delete element.dataset.reveal;
    };
  }, [reduced]);

  const Component = as;
  const style = delay ? ({ '--reveal-delay': `${delay}s` } as CSSProperties) : undefined;
  return (
    <Component ref={ref as never} className={className} style={style}>
      {children}
    </Component>
  );
}
