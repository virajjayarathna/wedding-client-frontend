'use client';

import { SectionHeading } from '@/components/layout/section-heading';
import { Reveal } from '@/components/layout/reveal';
import { useNow } from '@/hooks/use-now';
import { formatLongDate } from '@/lib/format';
import { countdownState, type CountdownParts } from '@/lib/countdown';

const UNITS: ReadonlyArray<{ key: keyof CountdownParts; label: string }> = [
  { key: 'days', label: 'Days' },
  { key: 'hours', label: 'Hours' },
  { key: 'minutes', label: 'Minutes' },
  { key: 'seconds', label: 'Seconds' },
];

export function CountdownSection({ weddingDate }: { weddingDate: string }) {
  const now = useNow();
  const state = now === null ? null : countdownState(weddingDate, now);

  if (state?.phase === 'past') return null;

  return (
    <section aria-labelledby="countdown-title" className="section paper-texture bg-surface">
      <div className="section-inner">
        <SectionHeading id="countdown-title" eyebrow="Save the date" title={state?.phase === 'today' ? 'Today is the day' : 'Counting down'} description={formatLongDate(weddingDate)} />
        {state?.phase !== 'today' && (
          <Reveal>
            <dl className="mx-auto grid max-w-2xl grid-cols-4 gap-2 sm:gap-6">
              {UNITS.map(({ key, label }) => {
                const value = state?.phase === 'upcoming' ? state.parts[key] : null;
                return (
                  <div key={key} className="flex flex-col-reverse items-center rounded-xl border border-border bg-card/70 px-1 py-5 shadow-soft sm:py-7">
                    <dt className="mt-3 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground sm:text-[0.7rem]">
                      {label}
                    </dt>
                    <dd
                      className="font-heading text-[clamp(1.75rem,8vw,3.25rem)] leading-none tabular-nums text-foreground"
                      aria-hidden={key === 'seconds' ? true : undefined}
                    >
                      {value === null ? '–' : String(value).padStart(2, '0')}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </Reveal>
        )}
      </div>
    </section>
  );
}
