import { cn } from '@/lib/utils';

/**
 * Hairline flourish under section headings — a thin rule either side of a
 * small diamond, in the couple's ornament colour. Purely decorative.
 */
export function Ornament({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('flex items-center justify-center gap-3 text-ornament', className)}>
      <span className="h-px w-10 bg-gradient-to-r from-transparent to-current sm:w-16" />
      <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M12 2 L15 12 L12 22 L9 12 Z" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      </svg>
      <span className="h-px w-10 bg-gradient-to-l from-transparent to-current sm:w-16" />
    </div>
  );
}
