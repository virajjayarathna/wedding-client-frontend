import type { InviteFailureKind } from '@/features/invite/get-invite.server';

const HEADINGS: Record<InviteFailureKind, string> = {
  'not-found': 'Invitation not found',
  expired: 'This invitation has closed',
  unavailable: 'We couldn’t open your invitation',
};

export function InviteUnavailable({ kind, message }: { kind: InviteFailureKind; message: string }) {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 text-center bg-ivory">
      <div role="alert" className="bg-card p-8 rounded-2xl shadow-xl max-w-md w-full border border-gold-light/20">
        <h1 className="text-2xl font-serif mb-2 text-charcoal">{HEADINGS[kind]}</h1>
        <p className="text-charcoal/70 font-sans">{message}</p>
      </div>
    </main>
  );
}
