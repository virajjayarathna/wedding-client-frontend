import { cn } from '@/lib/utils';
import { Ornament } from './ornament';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  id?: string;
  description?: string;
  className?: string;
}

/** Every section opens the same way: eyebrow, serif title, ornament, optional lede. */
export function SectionHeading({ eyebrow, title, id, description, className }: SectionHeadingProps) {
  return (
    <header className={cn('mx-auto mb-12 max-w-xl text-center sm:mb-16', className)}>
      <p className="eyebrow mb-4">{eyebrow}</p>
      <h2 id={id} className="text-[clamp(2rem,6vw,3rem)]">
        {title}
      </h2>
      <Ornament className="mt-5" />
      {description && <p className="mt-6 text-muted-foreground">{description}</p>}
    </header>
  );
}
