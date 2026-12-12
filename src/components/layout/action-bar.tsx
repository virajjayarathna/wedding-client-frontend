'use client';

import { Download, Loader2, MapPin, Music2, Pause } from 'lucide-react';
import { m, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ActionBarProps {
  onRsvp: () => void;
  onDownload: () => void;
  downloading?: boolean;
  /** Present only when an uploaded track exists. */
  music?: { playing: boolean; onToggle: () => void };
  /** Placement override, e.g. to centre the bar over one column of a split layout. */
  className?: string;
}

const itemClass =
  'flex min-h-12 min-w-12 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground';

/**
 * Floating bottom bar: the invite's few real actions, always one thumb away.
 * RSVP is the primary (filled) action; the rest are quiet icon+label pairs.
 * Lives in components/ (not a feature) — features are passed in as callbacks.
 */
export function ActionBar({ onRsvp, onDownload, downloading = false, music, className }: ActionBarProps) {
  const reduced = useReducedMotion();
  return (
    <m.nav
      aria-label="Invitation actions"
      initial={reduced ? false : { y: 96, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={cn('fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]', className)}
    >
      <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1.5 shadow-soft">
        <a href="#venue" className={itemClass}>
          <MapPin className="size-[1.15rem]" aria-hidden="true" />
          Venue
        </a>
        <button type="button" onClick={onDownload} disabled={downloading} aria-label="Download invitation card (PDF)" className={itemClass}>
          {downloading ? <Loader2 className="size-[1.15rem] animate-spin" aria-hidden="true" /> : <Download className="size-[1.15rem]" aria-hidden="true" />}
          Card
        </button>
        {music && (
          <button type="button" onClick={music.onToggle} aria-pressed={music.playing} className={itemClass}>
            {music.playing ? <Pause className="size-[1.15rem]" aria-hidden="true" /> : <Music2 className="size-[1.15rem]" aria-hidden="true" />}
            {music.playing ? 'Pause' : 'Music'}
          </button>
        )}
        <button
          type="button"
          onClick={onRsvp}
          className="ml-1 flex min-h-12 cursor-pointer items-center rounded-full bg-primary px-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary-deep"
        >
          RSVP
        </button>
      </div>
    </m.nav>
  );
}
