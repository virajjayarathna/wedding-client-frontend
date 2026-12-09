import type { WeddingInfo } from '@/domain/invite';
import { Reveal } from '@/components/layout/reveal';
import { cn } from '@/lib/utils';
import { SectionTitle } from './ornaments';
import styles from './pavilion.module.css';

/**
 * What to wear: the admin's title and note, then the suggested colours as
 * folded fabric chips. Hidden entirely when no dress code is set.
 * Colours are strict 6-digit hex (validated in domain/invite.ts), so they
 * are safe in a style attribute; they are decoration — the note says it.
 */
export function PavilionDressCode({ wedding }: { wedding: WeddingInfo }) {
  if (!wedding.dressCode) return null;

  return (
    <section aria-labelledby="pavilion-dress" className={styles.section}>
      <div className={cn(styles.column, 'text-center')}>
        <SectionTitle id="pavilion-dress" eyebrow="What to wear" lead="Dress" accent="Code" />
        <Reveal>
          <p className={cn(styles.display, 'text-[1.6rem] leading-tight [overflow-wrap:anywhere]')}>{wedding.dressCode}</p>
          {wedding.dressCodeNote && <p className={cn(styles.italic, 'mx-auto mt-3 max-w-[32ch] text-[1.12rem] leading-relaxed text-muted-foreground')}>{wedding.dressCodeNote}</p>}
          {wedding.dressCodeColors.length > 0 && (
            <ul aria-hidden="true" className="mt-9 flex flex-wrap justify-center gap-3">
              {wedding.dressCodeColors.map((colour, index) => (
                <li key={`${colour}-${index}`} className={styles.swatch} style={{ backgroundColor: colour, rotate: `${(index - (wedding.dressCodeColors.length - 1) / 2) * 3}deg` }} />
              ))}
            </ul>
          )}
        </Reveal>
      </div>
    </section>
  );
}
