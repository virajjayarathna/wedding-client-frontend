import { Shirt } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { WeddingInfo } from '@/domain/invite';
import { cn } from '@/lib/utils';
import { Corners, Divider, InView, Medallion, SectionTitle } from './ornaments';
import styles from './enchanted.module.css';

/**
 * What to wear: a frosted card with the couple's palette as round swatches
 * that pop in one after another. Hidden until the admin gives the dress code
 * a title. Colours are strict hex (domain/invite.ts).
 */
export function DressCode({ wedding }: { wedding: Pick<WeddingInfo, 'dressCode' | 'dressCodeNote' | 'dressCodeColors'> }) {
  if (!wedding.dressCode) return null;
  const colours = wedding.dressCodeColors;
  return (
    <section aria-labelledby="enchanted-dress" className={styles.section}>
      <SectionTitle id="enchanted-dress" eyebrow="What to wear">
        Dress Code
      </SectionTitle>
      <InView className={cn(styles.card, styles.cardRise, 'mt-10 px-6 pt-9 pb-9 text-center')}>
        <Corners />
        <Medallion className={styles.medallionPop}>
          <Shirt className="size-7" />
        </Medallion>
        <p className={cn(styles.cardTitle, 'mt-5 [overflow-wrap:anywhere]')}>{wedding.dressCode}</p>
        <Divider className="mt-4" />
        {wedding.dressCodeNote && <p className={cn(styles.prose, styles.muted, 'mx-auto mt-5 max-w-[32ch]')}>{wedding.dressCodeNote}</p>}
        {colours.length > 0 && (
          <>
            <p className="sr-only">The suggested colours are shown as swatches.</p>
            <ul aria-hidden="true" className={styles.swatches}>
              {colours.map((colour, index) => (
                <li key={`${colour}-${index}`} style={{ '--swatch': colour, '--i': index } as CSSProperties} />
              ))}
            </ul>
          </>
        )}
      </InView>
    </section>
  );
}
