'use client';

import { RotateCcw } from 'lucide-react';
import { MessageScreen } from '@/components/state/message-screen';
import { Button } from '@/components/ui/button';

// Last-resort boundary. Never shows error.message — it can carry internals.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <MessageScreen
      role="alert"
      eyebrow="Something went wrong"
      title="We couldn’t show this page"
      action={
        <Button onClick={reset} variant="outline">
          <RotateCcw aria-hidden="true" />
          Try again
        </Button>
      }
    >
      <p>Please try again. If it keeps happening, reopen your invitation link.</p>
    </MessageScreen>
  );
}
