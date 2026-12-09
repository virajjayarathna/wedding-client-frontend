'use client';

import { useReducedMotion } from 'framer-motion';
import { useRef, useState } from 'react';
import { WEDDING_TIME_ZONE, formatLongDate, formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Lotus, LotusDivider } from './ornaments';
import styles from './pavilion.module.css';

function dateParts(iso: string) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: WEDDING_TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(
    new Date(iso),
  );
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
  return { weekday: get('weekday'), day: get('day'), month: get('month'), year: get('year') };
}

/**
 * The date as a folded card: the guest taps the cover and it unfolds upward
 * on its top edge to reveal the day. The card keeps its size throughout, so
 * nothing below it shifts. Screen readers get the date in the cover's label
 * from the start — the fold is a flourish, never a gate on information.
 */
export function DateCard({ weddingDate, venueName }: { weddingDate: string; venueName: string | null }) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const { weekday, day, month, year } = dateParts(weddingDate);

  const unfold = () => {
    setOpen(true);
    // Keep keyboard focus on the card once its button goes away.
    window.setTimeout(() => bodyRef.current?.focus({ preventScroll: true }), reduced ? 0 : 500);
  };

  return (
    <div className={cn(styles.column, 'pt-12')}>
      <div className={styles.unfold} data-open={open}>
        {!open || !reduced ? (
          <button
            type="button"
            onClick={unfold}
            inert={open}
            aria-hidden={open ? true : undefined}
            aria-label={`Unfold to see our wedding date: ${formatLongDate(weddingDate)}`}
            className={styles.unfoldCover}
          >
            <span aria-hidden="true" className={styles.crease} />
            <Lotus className="w-16 text-ornament" />
            <span className={cn(styles.italic, 'text-[1.6rem] leading-tight')}>A date to remember</span>
            <span className={cn(styles.caps, 'text-[0.62rem]')}>Tap to unfold</span>
          </button>
        ) : null}

        <div ref={bodyRef} tabIndex={-1} className={cn(styles.sheet, styles.unfoldBody, 'px-6 py-10 text-center outline-none')}>
          <p className={styles.eyebrow}>{weekday}</p>
          <p className={cn(styles.bigDate, 'mt-3')}>{day}</p>
          <p className={cn(styles.display, 'mt-2 text-[1.9rem] tracking-[0.04em]')}>
            {month} <span className={styles.ink}>{year}</span>
          </p>
          <LotusDivider className="my-5" />
          <p className={cn(styles.caps, 'leading-loose')}>
            From {formatTime(weddingDate)}
            {venueName && (
              <>
                <br />
                <span className="[overflow-wrap:anywhere]">{venueName}</span>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
