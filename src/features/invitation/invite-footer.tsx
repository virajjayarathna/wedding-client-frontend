import type { WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { formatDate } from '@/lib/format';

export function InviteFooter({ wedding }: { wedding: WeddingInfo }) {
  const [first, second] = coupleNames(wedding);
  return (
    <footer className="paper-texture bg-surface px-6 pb-36 pt-20 text-center">
      <p className="eyebrow">With love</p>
      <p className="mt-4 display-script text-5xl text-foreground sm:text-6xl">
        {first} <span className="font-heading text-[0.45em] italic text-primary-ink">&amp;</span> {second}
      </p>
      <p className="mt-4 text-sm tracking-[0.2em] text-muted-foreground">{formatDate(wedding.weddingDate)}</p>
    </footer>
  );
}
