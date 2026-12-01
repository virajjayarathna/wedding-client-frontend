import type { WeddingInfo } from '@/domain/invite';
import { coupleNames, parentsLine } from '@/domain/invite-model';
import { MediaImage } from '@/components/media/media-image';
import { Ornament } from '@/components/layout/ornament';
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
      <Reveal className="mx-auto max-w-xl">
        <article className="frame-double paper-texture rounded-sm bg-card px-6 py-14 text-center shadow-lifted sm:px-14 sm:py-16">
          <div className="mb-10 flex justify-center">
            {wedding.pdfLogoUrl ? (
              <div className="relative h-24 w-40">
                <MediaImage src={wedding.pdfLogoUrl} alt="" fill sizes="160px" className="object-contain" />
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="flex size-20 items-center justify-center rounded-full border border-ornament/60 font-heading text-2xl tracking-[0.15em] text-primary-ink"
              >
                {monogram}
              </div>
            )}
          </div>

          {fathers.length > 0 && (
            <p className="font-heading text-[0.8rem] uppercase leading-loose tracking-[0.18em] text-foreground">
              {fathers.map((name, index) => (
                <span key={name} className="block">
                  {index > 0 && <span className="my-1 block text-[0.7rem] text-muted-foreground">together with</span>}
                  {parentsLine(name)}
                </span>
              ))}
            </p>
          )}

          <p className="mt-6 text-[0.8rem] uppercase tracking-[0.18em] text-muted-foreground">
            request the honour of the presence of
          </p>

          <p className="mx-auto mt-6 max-w-sm border-y border-ornament/50 px-4 py-4 font-heading text-xl text-foreground sm:text-2xl">
            {guestName}
          </p>

          <p className="mt-6 text-[0.8rem] uppercase leading-relaxed tracking-[0.18em] text-muted-foreground">
            {isHomeComing ? 'to celebrate the homecoming of their son & daughter' : 'to celebrate the wedding of their daughter & son'}
          </p>

          <p className="mt-5 display-script text-[clamp(2.6rem,10vw,3.6rem)] text-foreground">
            {first} <span className="font-heading text-[0.45em] italic text-primary-ink">&amp;</span> {second}
          </p>

          <Ornament className="my-10" />

          <dl className="grid gap-6 sm:grid-cols-3 sm:gap-4">
            <div>
              <dt className="eyebrow">Date</dt>
              <dd className="mt-2 font-heading text-base text-foreground">{formatLongDate(wedding.weddingDate)}</dd>
            </div>
            <div>
              <dt className="eyebrow">Time</dt>
              <dd className="mt-2 font-heading text-base text-foreground">{formatTime(wedding.weddingDate)}</dd>
            </div>
            <div>
              <dt className="eyebrow">Venue</dt>
              <dd className="mt-2 font-heading text-base text-foreground">{wedding.venueName ?? 'To be announced'}</dd>
            </div>
          </dl>
        </article>
      </Reveal>
    </section>
  );
}
