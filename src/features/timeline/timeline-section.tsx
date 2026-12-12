import type { TimelineEvent } from '@/domain/invite';
import { Reveal } from '@/components/layout/reveal';
import { SectionHeading } from '@/components/layout/section-heading';
import { ScrollThread } from '@/components/layout/scroll-motion';

/**
 * Order of the day: ruled rows, the time on the left in large type, the event
 * beside it. A thread draws down the left edge as the guest scrolls, and each
 * row's dot sits on it.
 */
export function TimelineSection({ timeline }: { timeline: TimelineEvent[] }) {
  if (timeline.length === 0) return null;

  return (
    <section aria-labelledby="timeline-title" className="section paper-texture bg-surface">
      <div className="section-inner grid gap-x-16 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <SectionHeading id="timeline-title" title="Order of events" className="md:self-start" />
        <ol className="relative border-t border-border pl-6 sm:pl-8">
          <ScrollThread className="left-0" />
          {timeline.map((event, index) => (
            <Reveal
              as="li"
              variant="right"
              key={`${event.time}-${index}`}
              delay={index * 0.08}
              className="relative grid before:absolute before:left-[calc(-1.5rem-3px)] before:top-[2.1rem] before:size-[7px] before:rounded-full before:bg-ornament before:ring-4 before:ring-surface sm:before:left-[calc(-2rem-3px)] sm:before:top-[2.35rem] grid-cols-[5.5rem_minmax(0,1fr)] gap-x-5 border-b border-border py-6 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-8"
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
