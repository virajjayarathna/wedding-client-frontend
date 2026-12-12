import type { WeddingInfo } from '@/domain/invite';
import { coupleNames, parentsLine } from '@/domain/invite-model';
import { MediaImage } from '@/components/media/media-image';
import { Reveal } from '@/components/layout/reveal';
import { formatLongDate, formatTime } from '@/lib/format';

interface InvitationCardProps {
  wedding: WeddingInfo;
  guestName: string;
}

/**
 * The printed card, in the traditional Sri Lankan form: both families
 * request the honour of the guest's presence at the wedding of "their
 * daughter & son". A homecoming is hosted from the groom's side, so his
 * family leads and the line reads "son & daughter".
 *
 * The one centred object on the page: a card is symmetric by nature. The
 * guest's own name and the date are the two things set large.
 */
export function InvitationCard({ wedding, guestName }: InvitationCardProps) {
  const [first, second] = coupleNames(wedding);
  const isHomeComing = wedding.ceremonyType === 'HOME_COMING';
  const fathers = (isHomeComing
    ? [wedding.groomFatherName, wedding.brideFatherName]
    : [wedding.brideFatherName, wedding.groomFatherName]
  ).filter((name): name is string => Boolean(name));
  const monogram = `${first.charAt(0)}${second.charAt(0)}`.toUpperCase();

  return (
    <section id="invitation" aria-label="Your invitation" className="section bg-background">
      <Reveal variant="unfold" className="mx-auto max-w-2xl">
        <article className="frame-double paper-texture rounded-sm bg-card px-6 py-14 text-center shadow-soft sm:px-16 sm:py-20">
          <div className="mb-10 flex justify-center">
            {wedding.pdfLogoUrl ? (
              <div className="relative h-24 w-40">
                <MediaImage src={wedding.pdfLogoUrl} alt="" fill sizes="160px" className="object-contain" />
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="flex size-20 items-center justify-center rounded-full border border-ornament/60 font-heading text-2xl text-primary-ink"
              >
                {monogram}
              </div>
            )}
          </div>

          {fathers.length > 0 && (
            <p className="font-heading text-lg leading-relaxed text-foreground sm:text-xl">
              {fathers.map((name, index) => (
                <span key={name} className="block">
                  {index > 0 && <span className="my-1 block text-base text-muted-foreground">together with</span>}
                  {parentsLine(name)}
                </span>
              ))}
            </p>
          )}

          <p className="mt-8 text-base text-muted-foreground">request the honour of the presence of</p>

          <p className="mx-auto mt-5 max-w-md border-y border-ornament/50 py-5 font-heading text-[clamp(1.75rem,7vw,2.5rem)] leading-tight text-foreground">
            {guestName}
          </p>

          <p className="mt-6 text-base text-muted-foreground">
            {isHomeComing ? 'to celebrate the homecoming of their son & daughter' : 'to celebrate the wedding of their daughter & son'}
          </p>

          <p className="mt-6 display-script text-[clamp(3.25rem,13vw,5rem)] text-foreground">
            {first} <span className="text-[0.6em] text-primary-ink">&amp;</span> {second}
          </p>

          <dl className="mt-12 grid gap-8 border-t border-ornament/50 pt-10 sm:grid-cols-2 sm:gap-x-0">
            <div className="sm:col-span-2">
              <dt className="text-sm text-muted-foreground">Date</dt>
              <dd className="mt-1 font-heading text-[clamp(1.6rem,6vw,2.25rem)] leading-tight text-foreground">{formatLongDate(wedding.weddingDate)}</dd>
            </div>
            <div className="sm:border-r sm:border-ornament/40 sm:pr-6">
              <dt className="text-sm text-muted-foreground">Time</dt>
              <dd className="mt-1 font-heading text-xl text-foreground">{formatTime(wedding.weddingDate)}</dd>
            </div>
            <div className="sm:pl-6">
              <dt className="text-sm text-muted-foreground">Venue</dt>
              <dd className="mt-1 font-heading text-xl text-foreground">{wedding.venueName ?? 'To be announced'}</dd>
            </div>
          </dl>
        </article>
      </Reveal>
    </section>
  );
}
