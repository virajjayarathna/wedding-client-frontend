import { Skeleton } from '@/components/ui/skeleton';

/** Streamed while the server fetches the invite — mirrors the envelope screen. */
export default function InviteLoading() {
  return (
    <main aria-busy="true" className="flex min-h-[100svh] flex-col items-center justify-center gap-8 bg-background px-6">
      <span className="sr-only">Opening your invitation…</span>
      <Skeleton className="h-3 w-40 rounded-full" />
      <Skeleton className="h-9 w-64 rounded-full" />
      <Skeleton className="aspect-[5/3.2] w-[min(90vw,500px)] rounded-md" />
    </main>
  );
}
