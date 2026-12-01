import type { ReactNode } from 'react';
import { Ornament } from '@/components/layout/ornament';

interface MessageScreenProps {
  eyebrow: string;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  role?: 'alert' | 'status';
}

/** Full-screen stationery card for every non-invite state (home, 404, expired, error). */
export function MessageScreen({ eyebrow, title, children, action, role }: MessageScreenProps) {
  return (
    <main className="paper-texture flex min-h-[100svh] items-center justify-center bg-background p-6">
      <section role={role} className="frame-double w-full max-w-md rounded-sm bg-card px-8 py-14 text-center shadow-lifted">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 text-[clamp(1.75rem,6vw,2.25rem)]">{title}</h1>
        <Ornament className="my-6" />
        {children && <div className="space-y-3 text-muted-foreground">{children}</div>}
        {action && <div className="mt-8">{action}</div>}
      </section>
    </main>
  );
}
