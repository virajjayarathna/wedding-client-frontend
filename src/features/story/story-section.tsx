import { SectionHeading } from '@/components/layout/section-heading';
import { Reveal } from '@/components/layout/reveal';

/** The couple's own words. Rendered as plain text — never HTML. */
export function StorySection({ story }: { story: string }) {
  const paragraphs = story
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  if (paragraphs.length === 0) return null;

  return (
    <section aria-labelledby="story-title" className="section bg-background">
      <div className="section-inner grid gap-x-16 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <SectionHeading id="story-title" title="How it began" className="md:self-start" />
        <Reveal variant="stagger" className="max-w-[40rem] space-y-6 text-[1.125rem] leading-[1.8] text-foreground/90 sm:text-[1.1875rem]">
          {paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className={
                index === 0
                  ? 'first-letter:float-left first-letter:mr-3 first-letter:font-heading first-letter:text-[4.25rem] first-letter:leading-[0.8] first-letter:text-primary-ink'
                  : undefined
              }
            >
              {paragraph}
            </p>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
