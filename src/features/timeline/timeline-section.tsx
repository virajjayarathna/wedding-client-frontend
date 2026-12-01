import type { TimelineEvent } from '@/domain/invite';
import { Reveal } from '@/components/layout/reveal';
import { SectionHeading } from '@/components/layout/section-heading';

/** Order of the day: a single centred spine with time on one side, event on the other. */
export function TimelineSection({ timeline }: { timeline: TimelineEvent[] }) {
  if (timeline.length === 0) return null;

  return (
    <section aria-labelledby="timeline-title" className="section paper-texture bg-surface">
      <div className="section-inner">
        <SectionHeading id="timeline-title" eyebrow="The day" title="Order of events" />
        <ol className="relative mx-auto max-w-xl">
          <span aria-hidden="true" className="absolute inset-y-2 left-[6rem] w-px bg-gradient-to-b from-transparent via-ornament/60 to-transparent sm:left-1/2" />
          {timeline.map((event, index) => (
            <Reveal as="li" key={`${event.time}-${index}`} delay={index * 0.06} className="relative grid grid-cols-[5rem_1fr] gap-x-8 py-5 sm:grid-cols-2 sm:gap-x-12">
              <p className="text-right font-heading text-base text-primary-ink sm:text-lg">{event.time}</p>
              <span aria-hidden="true" className="absolute left-[6rem] top-7 size-2.5 -translate-x-1/2 rotate-45 border border-ornament bg-background sm:left-1/2" />
              <div>
                <p className="font-heading text-lg text-foreground">{event.title}</p>
                {event.description && <p className="mt-1 text-sm text-muted-foreground">{event.description}</p>}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
