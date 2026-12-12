import type { WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { Reveal } from '@/components/layout/reveal';

/**
 * A letter's close: a sign-off, the names in script, flush left under a
 * hairline. The date is not repeated here; it is on the card and at the venue.
 */
export function InviteFooter({ wedding }: { wedding: WeddingInfo }) {
  const [first, second] = coupleNames(wedding);
  return (
    <footer className="paper-texture bg-surface px-6 pb-36 pt-20">
      <Reveal variant="heading" className="mx-auto max-w-6xl pt-10">
        <p className="text-lg text-muted-foreground">With love</p>
        <p className="mt-3 display-script text-[clamp(3.5rem,14vw,7rem)] text-foreground">
          {first} <span className="text-[0.6em] text-primary-ink">&amp;</span> {second}
        </p>
      </Reveal>
    </footer>
  );
}
