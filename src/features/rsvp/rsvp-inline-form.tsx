'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Heart, Loader2, Minus, Plus, Send } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import type { GuestDetails, WeddingInfo } from '@/domain/invite';
import { userMessage } from '@/lib/api-error';
import { formatDate, isPast } from '@/lib/format';
import { cn } from '@/lib/utils';
import { celebrate } from './celebrate';
import { useSubmitRsvp } from './hooks';
import { defaultRsvpValues, rsvpFormSchema, toRsvpRequest, type RsvpAnswer, type RsvpFormInput, type RsvpFormValues } from './schema';

interface RsvpInlineFormProps {
  token: string;
  wedding: WeddingInfo;
  guest: GuestDetails;
  guestName: string;
}

const SERIF = '[font-family:var(--ff-cormorant),var(--font-serif)]';
const LABEL = 'mb-2 block font-sans text-[0.68rem] font-medium uppercase tracking-[0.26em] text-primary-ink';
const FIELD = cn(SERIF, 'min-h-12 w-full rounded-xl border border-ornament/50 bg-card/70 px-4 text-[1.1rem] text-foreground outline-none focus-visible:ring-4 focus-visible:ring-ring');
const SUBMIT =
  'flex min-h-13 w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-foreground px-8 font-sans text-[0.8rem] font-semibold uppercase tracking-[0.24em] text-background shadow-lifted transition-[filter,transform] hover:brightness-110 active:scale-[0.98] disabled:cursor-default disabled:opacity-60';

const ANSWERS: ReadonlyArray<{ value: RsvpAnswer; label: string }> = [
  { value: 'ATTENDING', label: 'Joyfully accepts' },
  { value: 'DECLINING', label: 'Regretfully declines' },
];

/**
 * The RSVP as an on-page form rather than a bottom sheet — used by welcome
 * template 3, whose design keeps the reply inside the invitation. Same
 * schema, mutation and celebration as RsvpSheet.
 */
export function RsvpInlineForm({ token, wedding, guest, guestName }: RsvpInlineFormProps) {
  const [submitted, setSubmitted] = useState<RsvpAnswer | null>(null);
  const [editing, setEditing] = useState(false);
  const closed = isPast(wedding.rsvpDeadline);
  const answered = guest.rsvpStatus === 'ATTENDING' || guest.rsvpStatus === 'DECLINING';

  return (
    <div>
      <header className="mb-10 text-center">
        <p className="font-sans text-[0.68rem] font-medium uppercase tracking-[0.34em] text-primary-ink">Kindly reply</p>
        <h2 id="rsvp-title" className="mt-3 [font-family:var(--ff-cinzel),var(--font-serif)] text-[clamp(1.6rem,7vw,2.1rem)] uppercase tracking-[0.06em]">
          Will you <span className="text-primary-ink">join us</span>
        </h2>
        <p className={cn(SERIF, 'mx-auto mt-5 max-w-[34ch] text-[1.1rem] leading-relaxed text-muted-foreground')}>
          It would mean so much to have you with us. Please let us know if you can join the celebration.
        </p>
        {wedding.rsvpDeadline && (
          <p className="mt-4 font-sans text-[0.68rem] uppercase leading-loose tracking-[0.24em] text-primary-ink">
            {closed ? `Replies closed on ${formatDate(wedding.rsvpDeadline)}` : `Kindly reply by ${formatDate(wedding.rsvpDeadline)}`}
          </p>
        )}
      </header>

      {submitted && !editing ? (
        <ThankYou answer={submitted} onChange={closed ? undefined : () => setEditing(true)} />
      ) : closed ? (
        <p className={cn(SERIF, 'rounded-xl border border-ornament/40 bg-card/60 p-5 text-center text-[1.05rem] text-muted-foreground')}>
          {answered ? 'Thank you — your reply is with us.' : 'If your plans have changed, please contact the family directly.'}
        </p>
      ) : (
        <Form
          token={token}
          guest={guest}
          guestName={guestName}
          onSubmitted={(answer) => {
            setSubmitted(answer);
            setEditing(false);
          }}
        />
      )}
    </div>
  );
}

function Form({ token, guest, guestName, onSubmitted }: { token: string; guest: GuestDetails; guestName: string; onSubmitted: (answer: RsvpAnswer) => void }) {
  const schema = useMemo(() => rsvpFormSchema(guest.maxAttendants), [guest.maxAttendants]);
  const { control, register, handleSubmit, formState } = useForm<RsvpFormInput, unknown, RsvpFormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaultRsvpValues(guest),
    mode: 'onTouched',
  });
  const answer = useWatch({ control, name: 'rsvpStatus' });
  const count = useWatch({ control, name: 'attendingCount' });
  const submit = useSubmitRsvp(token);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await submit.mutateAsync(toRsvpRequest(values));
      if (values.rsvpStatus === 'ATTENDING') void celebrate();
      onSubmitted(values.rsvpStatus);
    } catch (error) {
      toast.error(userMessage(error));
    }
  });

  const status =
    answer === 'ATTENDING'
      ? count > 1
        ? `Wonderful — we’ll save ${count} seats for you.`
        : 'Wonderful — we’ll save a seat for you.'
      : answer === 'DECLINING'
        ? 'You’ll be missed. Thank you for letting us know.'
        : 'Please tell us if you can attend.';

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-7">
      <div>
        <label htmlFor="rsvp-name" className={LABEL}>
          Full name
        </label>
        <input id="rsvp-name" readOnly value={guestName} className={FIELD} aria-describedby="rsvp-name-hint" />
        <p id="rsvp-name-hint" className="sr-only">
          Your name as it appears on the invitation.
        </p>
      </div>

      <Controller
        control={control}
        name="rsvpStatus"
        render={({ field, fieldState }) => (
          <fieldset aria-describedby={fieldState.error ? 'rsvp-inline-status-error' : undefined}>
            <legend className={LABEL}>Will you attend?</legend>
            <div className="grid grid-cols-2 gap-3">
              {ANSWERS.map(({ value, label }) => {
                const selected = field.value === value;
                return (
                  <label
                    key={value}
                    className={cn(
                      SERIF,
                      'flex min-h-14 cursor-pointer items-center justify-center rounded-xl border px-2 text-center text-[1.08rem] leading-tight transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring',
                      selected ? 'border-ornament bg-primary-soft text-foreground' : 'border-ornament/45 text-muted-foreground hover:bg-card/60',
                    )}
                  >
                    <input type="radio" name={field.name} value={value} checked={selected} onChange={() => field.onChange(value)} onBlur={field.onBlur} className="sr-only" />
                    {label}
                  </label>
                );
              })}
            </div>
            {fieldState.error && (
              <p id="rsvp-inline-status-error" role="alert" className="mt-2 text-center text-sm text-destructive">
                {fieldState.error.message}
              </p>
            )}
          </fieldset>
        )}
      />

      {answer === 'ATTENDING' && guest.maxAttendants > 1 && (
        <Controller
          control={control}
          name="attendingCount"
          render={({ field, fieldState }) => (
            <div>
              <p id="rsvp-count-label" className={LABEL}>
                Number of guests
              </p>
              <div className="flex items-center justify-center gap-8" role="group" aria-labelledby="rsvp-count-label">
                <button
                  type="button"
                  aria-label="One fewer guest"
                  disabled={field.value <= 1}
                  onClick={() => field.onChange(Math.max(1, field.value - 1))}
                  className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-ornament/50 bg-primary-soft text-foreground disabled:cursor-default disabled:opacity-40"
                >
                  <Minus className="size-4" aria-hidden="true" />
                </button>
                <output aria-live="polite" className="min-w-8 text-center [font-family:var(--ff-cinzel),var(--font-serif)] text-[2rem] tabular-nums text-foreground">
                  {field.value}
                </output>
                <button
                  type="button"
                  aria-label="One more guest"
                  disabled={field.value >= guest.maxAttendants}
                  onClick={() => field.onChange(Math.min(guest.maxAttendants, field.value + 1))}
                  className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-ornament/50 bg-primary-soft text-foreground disabled:cursor-default disabled:opacity-40"
                >
                  <Plus className="size-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 text-center text-xs text-muted-foreground">Your invitation is for up to {guest.maxAttendants} guests.</p>
              {fieldState.error && <p className="mt-1 text-center text-sm text-destructive">{fieldState.error.message}</p>}
            </div>
          )}
        />
      )}

      {answer === 'ATTENDING' && (
        <div>
          <label htmlFor="rsvp-dietary" className={LABEL}>
            Dietary requirements <span className="normal-case tracking-normal text-muted-foreground">(optional)</span>
          </label>
          <input id="rsvp-dietary" autoComplete="off" maxLength={500} placeholder="Vegetarian, allergies…" className={FIELD} {...register('dietaryNotes')} />
          {formState.errors.dietaryNotes && <p className="mt-1 text-sm text-destructive">{formState.errors.dietaryNotes.message}</p>}
        </div>
      )}

      <p aria-live="polite" className={cn(SERIF, 'rounded-lg border border-ornament/40 bg-primary-soft px-4 py-2.5 text-center text-[0.98rem] text-muted-foreground')}>
        {status}
      </p>

      <button type="submit" disabled={submit.isPending} className={SUBMIT}>
        {submit.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
        {submit.isPending ? 'Sending…' : 'Send my reply'}
      </button>
    </form>
  );
}

function ThankYou({ answer, onChange }: { answer: RsvpAnswer; onChange?: () => void }) {
  const attending = answer === 'ATTENDING';
  return (
    <div role="status" className="rounded-2xl border border-ornament/40 bg-card/60 px-6 py-9 text-center">
      <span aria-hidden="true" className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary-soft text-primary-ink">
        <Heart className="size-6" />
      </span>
      <p className="mt-4 [font-family:var(--ff-cinzel),var(--font-serif)] text-xl uppercase tracking-[0.08em]">Thank you</p>
      <p className={cn(SERIF, 'mt-2 text-[1.1rem] text-muted-foreground')}>
        {attending ? 'Your reply has been received. We can’t wait to celebrate with you.' : 'You’ll be missed. Thank you for your kind reply.'}
      </p>
      {onChange && (
        <button type="button" onClick={onChange} className="mt-6 min-h-11 cursor-pointer font-sans text-xs uppercase tracking-[0.2em] text-primary-ink underline decoration-ornament/50 underline-offset-4">
          Change my reply
        </button>
      )}
    </div>
  );
}
