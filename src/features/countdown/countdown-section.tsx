'use client';

import { SectionHeading } from '@/components/layout/section-heading';
import { Reveal } from '@/components/layout/reveal';
import { useNow } from '@/hooks/use-now';
import { countdownState, type CountdownParts } from '@/lib/countdown';

const UNITS: ReadonlyArray<{ key: keyof CountdownParts; label: string }> = [
  { key: 'days', label: 'Days' },
  { key: 'hours', label: 'Hours' },
  { key: 'minutes', label: 'Minutes' },
  { key: 'seconds', label: 'Seconds' },
];

/**
 * Four numbers across the width, set at display size and parted by hairlines.
 * The date itself is said once in the invitation card; this section is only
 * the time that is left.
 */
export function CountdownSection({ weddingDate }: { weddingDate: string }) {
  const now = useNow();
  const state = now === null ? null : countdownState(weddingDate, now);

  if (state?.phase === 'past') return null;

  return (
    <section aria-labelledby="countdown-title" className="section paper-texture bg-surface">
      <div className="section-inner">
        <SectionHeading id="countdown-title" title={state?.phase === 'today' ? 'Today is the day' : 'Counting down'} />
        {state?.phase !== 'today' && (
          <Reveal>
            <dl className="grid grid-cols-4">
              {UNITS.map(({ key, label }) => {
                const value = state?.phase === 'upcoming' ? state.parts[key] : null;
                return (
                  <div key={key} className="flex flex-col-reverse items-start border-l border-ornament/50 pl-3 first:border-l-0 first:pl-0 sm:pl-8 sm:first:pl-0">
                    <dt className="mt-3 text-sm text-muted-foreground">{label}</dt>
                    <dd
                      className="font-heading text-[clamp(2.25rem,12vw,6.5rem)] leading-none tabular-nums text-foreground"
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
