import type { TimelineEvent } from '@/domain/invite';
import { Reveal } from '@/components/layout/reveal';
import { SectionHeading } from '@/components/layout/section-heading';

/** Order of the day: ruled rows, the time on the left in large type, the event beside it. */
export function TimelineSection({ timeline }: { timeline: TimelineEvent[] }) {
  if (timeline.length === 0) return null;

  return (
    <section aria-labelledby="timeline-title" className="section paper-texture bg-surface">
      <div className="section-inner grid gap-x-16 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <SectionHeading id="timeline-title" title="Order of events" className="md:self-start" />
        <ol className="border-t border-border">
          {timeline.map((event, index) => (
            <Reveal
              as="li"
              key={`${event.time}-${index}`}
              delay={index * 0.06}
              className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-5 border-b border-border py-6 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-8"
            >
              <p className="font-heading text-xl tabular-nums text-primary-ink sm:text-2xl">{event.time}</p>
              <div>
                <p className="font-heading text-xl text-foreground sm:text-2xl">{event.title}</p>
                {event.description && <p className="mt-1 text-base text-muted-foreground">{event.description}</p>}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
