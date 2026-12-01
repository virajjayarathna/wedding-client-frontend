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
      <SectionHeading id="story-title" eyebrow="Our story" title="How it began" />
      <Reveal className="prose-narrow space-y-5 text-center text-[1.05rem] leading-relaxed text-foreground/90">
        {paragraphs.map((paragraph, index) => (
          <p key={index} className={index === 0 ? 'first-letter:font-heading first-letter:text-4xl first-letter:text-primary-ink' : undefined}>
            {paragraph}
          </p>
        ))}
      </Reveal>
    </section>
  );
}
