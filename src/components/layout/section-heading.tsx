import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  title: string;
  id?: string;
  description?: string;
  className?: string;
}

/**
 * A section opens with its title set large and flush left, under a hairline
 * that runs the width of the head, then an optional one-line lede. No label
 * above it: the title says what the section is.
 */
export function SectionHeading({ title, id, description, className }: SectionHeadingProps) {
  return (
    <header className={cn('mb-10 max-w-[34rem] border-t border-ornament/60 pt-6 sm:mb-14', className)}>
      <h2 id={id} className="text-[clamp(2.25rem,9vw,3.5rem)] leading-[1.05]">
        {title}
      </h2>
      {description && <p className="mt-4 text-lg text-muted-foreground">{description}</p>}
    </header>
  );
}
