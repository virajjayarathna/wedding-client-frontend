import type { WeddingInfo } from '@/domain/invite';
import { Reveal } from '@/components/layout/reveal';
import { cn } from '@/lib/utils';
import { SectionTitle } from './ornaments';
import styles from './lantern.module.css';

/**
 * The couple's colours as silk ribbons (the bow on the bouquet) hung from a
 * rail. Hidden until the admin gives the dress code a title. Colours are
 * strict hex (domain/invite.ts).
 */
export function DressCode({ wedding }: { wedding: Pick<WeddingInfo, 'dressCode' | 'dressCodeNote' | 'dressCodeColors'> }) {
  if (!wedding.dressCode) return null;
  return (
    <section aria-labelledby="lantern-dress" className={styles.section}>
      <div className={styles.column}>
        <SectionTitle id="lantern-dress" detail="lanterns" flip>
          What to wear
        </SectionTitle>
        {wedding.dressCodeColors.length > 0 && (
          <ul aria-hidden="true" className={styles.ribbons}>
            {wedding.dressCodeColors.map((colour, index) => (
              <li key={`${colour}-${index}`} style={{ backgroundColor: colour }} />
            ))}
          </ul>
        )}
        <Reveal>
          <p className={cn(styles.display, 'mt-8 text-[1.75rem] [overflow-wrap:anywhere]')}>{wedding.dressCode}</p>
          {wedding.dressCodeNote && <p className="mt-3 text-[1.0625rem] leading-[1.75] text-muted-foreground">{wedding.dressCodeNote}</p>}
        </Reveal>
      </div>
    </section>
  );
}
