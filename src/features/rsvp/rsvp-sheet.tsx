'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Heart, Loader2, Minus, Plus, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import type { GuestDetails, WeddingInfo } from '@/domain/invite';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { userMessage } from '@/lib/api-error';
import { formatDate, isPast } from '@/lib/format';
import { cn } from '@/lib/utils';
import { celebrate } from './celebrate';
import { useSubmitRsvp } from './hooks';
import { defaultRsvpValues, rsvpFormSchema, toRsvpRequest, type RsvpAnswer, type RsvpFormInput, type RsvpFormValues } from './schema';

interface RsvpSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  token: string;
  wedding: WeddingInfo;
  guest: GuestDetails;
}

const ANSWER_OPTIONS: ReadonlyArray<{ value: RsvpAnswer; label: string; hint: string; Icon: typeof Check }> = [
  { value: 'ATTENDING', label: 'Joyfully accepts', hint: 'I’ll be there', Icon: Check },
  { value: 'DECLINING', label: 'Regretfully declines', hint: 'I can’t make it', Icon: X },
];

export function RsvpSheet({ open, onOpenChange, token, wedding, guest }: RsvpSheetProps) {
  const [submitted, setSubmitted] = useState<RsvpAnswer | null>(null);
  const deadlinePassed = isPast(wedding.rsvpDeadline);

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) setSubmitted(null);
  };

  return (
    <Drawer open={open} onOpenChange={handleOpenChange} repositionInputs={false}>
      <DrawerContent className="mx-auto max-h-[92svh] max-w-lg rounded-t-2xl border-border bg-background">
        <div className="overflow-y-auto overscroll-contain px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          {submitted ? (
            <Confirmation answer={submitted} onDone={() => handleOpenChange(false)} />
          ) : deadlinePassed ? (
            <DeadlinePassed deadline={wedding.rsvpDeadline} />
          ) : (
            <RsvpForm token={token} wedding={wedding} guest={guest} onSubmitted={setSubmitted} />
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

function SheetHeader({ title, description }: { title: string; description: string }) {
  return (
    <DrawerHeader className="px-0 pb-2 pt-6 text-center md:text-center">
      <p className="eyebrow">RSVP</p>
      <DrawerTitle className="mt-2 text-3xl font-normal">{title}</DrawerTitle>
      <DrawerDescription className="mt-2 text-sm">{description}</DrawerDescription>
    </DrawerHeader>
  );
}

function RsvpForm({
  token,
  wedding,
  guest,
  onSubmitted,
}: {
  token: string;
  wedding: WeddingInfo;
  guest: GuestDetails;
  onSubmitted: (answer: RsvpAnswer) => void;
}) {
  const schema = useMemo(() => rsvpFormSchema(guest.maxAttendants), [guest.maxAttendants]);
  const { control, register, handleSubmit, formState } = useForm<RsvpFormInput, unknown, RsvpFormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaultRsvpValues(guest),
    mode: 'onTouched',
  });
  const answer = useWatch({ control, name: 'rsvpStatus' });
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

  const deadline = wedding.rsvpDeadline ? `Kindly respond by ${formatDate(wedding.rsvpDeadline)}.` : 'We would love to hear from you.';

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8 pb-2">
      <SheetHeader title="Will you join us?" description={deadline} />

      <Controller
        control={control}
        name="rsvpStatus"
        render={({ field, fieldState }) => (
          <fieldset aria-describedby={fieldState.error ? 'rsvp-status-error' : undefined}>
            <legend className="sr-only">Your answer</legend>
            <div className="grid grid-cols-2 gap-3" role="radiogroup">
              {ANSWER_OPTIONS.map(({ value, label, hint, Icon }) => {
                const selected = field.value === value;
                return (
                  <label
                    key={value}
                    className={cn(
                      'flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border bg-card p-4 text-center transition-[border-color,background-color,box-shadow] duration-200',
                      'has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring',
                      selected ? 'border-primary-ink bg-primary-soft shadow-soft ring-1 ring-primary-ink' : 'border-border hover:border-ornament/60',
                    )}
                  >
                    <input
                      type="radio"
                      name={field.name}
                      value={value}
                      checked={selected}
                      onChange={() => field.onChange(value)}
                      onBlur={field.onBlur}
                      className="sr-only"
                    />
                    <span
                      className={cn(
                        'flex size-9 items-center justify-center rounded-full border transition-colors',
                        selected ? 'border-transparent bg-primary text-primary-foreground' : 'border-border text-muted-foreground',
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="font-heading text-base leading-tight text-foreground">{label}</span>
                    <span className="text-xs text-muted-foreground">{hint}</span>
                  </label>
                );
              })}
            </div>
            {fieldState.error && (
              <p id="rsvp-status-error" role="alert" className="mt-2 text-center text-sm text-destructive">
                {fieldState.error.message}
              </p>
            )}
          </fieldset>
        )}
      />

      {answer === 'ATTENDING' && (
        <div className="space-y-6 animate-in fade-in-0 slide-in-from-top-2 duration-300">
          {guest.maxAttendants > 1 && (
            <Controller
              control={control}
              name="attendingCount"
              render={({ field, fieldState }) => (
                <Field data-invalid={Boolean(fieldState.error)}>
                  <FieldLabel htmlFor="attendingCount">Number of guests, including you</FieldLabel>
                  <div className="flex items-center justify-between gap-4 rounded-xl border border-input bg-card p-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="One fewer guest"
                      disabled={field.value <= 1}
                      onClick={() => field.onChange(Math.max(1, field.value - 1))}
                    >
                      <Minus aria-hidden="true" />
                    </Button>
                    <output id="attendingCount" aria-live="polite" className="font-heading text-3xl tabular-nums text-foreground">
                      {field.value}
                    </output>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="One more guest"
                      disabled={field.value >= guest.maxAttendants}
                      onClick={() => field.onChange(Math.min(guest.maxAttendants, field.value + 1))}
                    >
                      <Plus aria-hidden="true" />
                    </Button>
                  </div>
                  <FieldDescription>Your invitation is for up to {guest.maxAttendants} guests.</FieldDescription>
                  {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
                </Field>
              )}
            />
          )}

          <Field data-invalid={Boolean(formState.errors.dietaryNotes)}>
            <FieldLabel htmlFor="dietaryNotes">Dietary requirements</FieldLabel>
            <Input
              id="dietaryNotes"
              autoComplete="off"
              maxLength={500}
              placeholder="Vegetarian, allergies… (optional)"
              aria-invalid={Boolean(formState.errors.dietaryNotes)}
              aria-describedby={formState.errors.dietaryNotes ? 'dietaryNotes-error' : undefined}
              {...register('dietaryNotes')}
            />
            {formState.errors.dietaryNotes && <FieldError id="dietaryNotes-error">{formState.errors.dietaryNotes.message}</FieldError>}
          </Field>
        </div>
      )}

      <Field data-invalid={Boolean(formState.errors.notes)}>
        <FieldLabel htmlFor="notes">A note for the couple</FieldLabel>
        <Textarea
          id="notes"
          rows={3}
          maxLength={500}
          placeholder="Optional"
          aria-invalid={Boolean(formState.errors.notes)}
          aria-describedby={formState.errors.notes ? 'notes-error' : undefined}
          {...register('notes')}
        />
        {formState.errors.notes && <FieldError id="notes-error">{formState.errors.notes.message}</FieldError>}
      </Field>

      <Button type="submit" size="lg" className="w-full" disabled={submit.isPending}>
        {submit.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Heart aria-hidden="true" />}
        {submit.isPending ? 'Sending…' : 'Send response'}
      </Button>
    </form>
  );
}

function Confirmation({ answer, onDone }: { answer: RsvpAnswer; onDone: () => void }) {
  const attending = answer === 'ATTENDING';
  return (
    <div className="pb-4 text-center" role="status">
      <SheetHeader
        title={attending ? 'Thank you!' : 'Thank you for letting us know'}
        description={attending ? 'Your response has been received. We can’t wait to celebrate with you.' : 'You’ll be missed. Thank you for your kind reply.'}
      />
      <div aria-hidden="true" className="mx-auto my-8 flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary-ink">
        <Heart className="size-7" />
      </div>
      <DrawerClose asChild>
        <Button size="lg" variant="outline" className="w-full" onClick={onDone}>
          Back to the invitation
        </Button>
      </DrawerClose>
    </div>
  );
}

function DeadlinePassed({ deadline }: { deadline: string | null }) {
  return (
    <div className="pb-6 text-center">
      <SheetHeader
        title="RSVPs are closed"
        description={deadline ? `Responses closed on ${formatDate(deadline)}.` : 'Responses are now closed.'}
      />
      <p className="mt-4 text-sm text-muted-foreground">If your plans have changed, please contact the family directly.</p>
      <DrawerClose asChild>
        <Button size="lg" variant="outline" className="mt-8 w-full">
          Close
        </Button>
      </DrawerClose>
    </div>
  );
}
