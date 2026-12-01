import { CalendarClock, CheckCircle2, XCircle } from 'lucide-react';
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

export function RsvpSection({ wedding, guest, onRespond }: RsvpSectionProps) {
  const closed = isPast(wedding.rsvpDeadline);
  const { tone, title, body } = statusCopy(guest);
  const Icon = tone === 'yes' ? CheckCircle2 : tone === 'no' ? XCircle : CalendarClock;

  return (
    <section id="rsvp" aria-labelledby="rsvp-title" className="section paper-texture bg-surface scroll-mt-4">
      <SectionHeading id="rsvp-title" eyebrow="RSVP" title="Kindly respond" />
      <Reveal className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-lifted">
        <Icon className={`mx-auto size-9 ${tone === 'no' ? 'text-muted-foreground' : 'text-primary-ink'}`} aria-hidden="true" />
        <p className="mt-4 font-heading text-2xl text-foreground" aria-live="polite">{title}</p>
        <p className="mt-2 text-muted-foreground">{body}</p>
        {wedding.rsvpDeadline && (
          <p className="mt-6 text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {closed ? 'Responses closed' : `Please reply by ${formatDate(wedding.rsvpDeadline)}`}
          </p>
        )}
        {!closed && (
          <Button size="lg" className="mt-8 w-full" onClick={onRespond} variant={tone === 'pending' ? 'default' : 'outline'}>
            {tone === 'pending' ? 'Respond now' : 'Change my response'}
          </Button>
        )}
      </Reveal>
    </section>
  );
}
