import type { GuestDetails, WeddingInfo } from '@/domain/invite';
import { Reveal } from '@/components/layout/reveal';
import { SectionHeading } from '@/components/layout/section-heading';
import { Button } from '@/components/ui/button';
import { formatDate, isPast } from '@/lib/format';

interface RsvpSectionProps {
  wedding: WeddingInfo;
  guest: GuestDetails;
  onRespond: () => void;
}

/** Where the guest stands: not yet answered, attending (with headcount), or declined. */
function statusCopy(guest: GuestDetails): { title: string; body: string; tone: 'pending' | 'yes' | 'no' } {
  if (guest.rsvpStatus === 'ATTENDING') {
    const count = guest.attendingCount ?? 1;
    return { tone: 'yes', title: 'You’re attending', body: count > 1 ? `We’ve saved ${count} seats for your party.` : 'We’ve saved a seat for you.' };
  }
  if (guest.rsvpStatus === 'DECLINING') {
    return { tone: 'no', title: 'You’ve declined', body: 'You’ll be missed. You can still change your answer.' };
  }
  return { tone: 'pending', title: 'We hope you can join us', body: 'Please let us know if you’ll be there.' };
}

/**
 * The guest's answer, set as a statement: where they stand in display type,
 * one line under it, one action. No card: the section is its own panel.
 */
export function RsvpSection({ wedding, guest, onRespond }: RsvpSectionProps) {
  const closed = isPast(wedding.rsvpDeadline);
  const { tone, title, body } = statusCopy(guest);

  return (
    <section id="rsvp" aria-labelledby="rsvp-title" className="section paper-texture bg-surface scroll-mt-4">
      <div className="section-inner">
        <SectionHeading id="rsvp-title" title="Kindly respond" />
        <Reveal variant="stagger" className="max-w-3xl">
          <p className="font-heading text-[clamp(1.75rem,6vw,2.75rem)] leading-[1.1] text-foreground" aria-live="polite">
            {title}
          </p>
          <p className="mt-5 text-lg text-muted-foreground">{body}</p>
          {tone === 'yes' && guest.tableName && (
            <p className="mt-6 inline-flex items-baseline gap-3 border-y border-border py-3 text-lg text-muted-foreground">
              You’re seated at
              <span className="font-heading text-[clamp(1.5rem,5vw,2rem)] leading-none text-primary">{guest.tableName}</span>
            </p>
          )}
          {wedding.rsvpDeadline && (
            <p className="mt-2 text-base text-muted-foreground">
              {closed ? 'Responses closed' : `Please reply by ${formatDate(wedding.rsvpDeadline)}`}
            </p>
          )}
          {!closed && (
            <Button size="lg" className="mt-10 w-full sm:w-auto sm:min-w-56" onClick={onRespond} variant={tone === 'pending' ? 'default' : 'outline'}>
              {tone === 'pending' ? 'Respond now' : 'Change my response'}
            </Button>
          )}
        </Reveal>
      </div>
    </section>
  );
}
