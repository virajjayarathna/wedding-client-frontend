import { MessageScreen } from '@/components/state/message-screen';
import type { InviteFailureKind } from '@/features/invite/get-invite.server';

const COPY: Record<InviteFailureKind, { eyebrow: string; title: string; hint: string }> = {
  'not-found': {
    eyebrow: 'Invitation',
    title: 'We couldn’t find this invitation',
    hint: 'Please check the link you were sent, or ask the family to share it again.',
  },
  expired: {
    eyebrow: 'Invitation',
    title: 'This invitation has closed',
    hint: 'Thank you for your interest. Please contact the family directly.',
  },
  unavailable: {
    eyebrow: 'One moment',
    title: 'We couldn’t open your invitation',
    hint: 'This is usually temporary. Please try again in a few minutes.',
  },
};

export function InviteUnavailable({ kind, message }: { kind: InviteFailureKind; message: string }) {
  const copy = COPY[kind];
  return (
    <MessageScreen role="alert" eyebrow={copy.eyebrow} title={copy.title}>
      <p>{message}</p>
      {message !== copy.hint && <p className="text-sm">{copy.hint}</p>}
    </MessageScreen>
  );
}
