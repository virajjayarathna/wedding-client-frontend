'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { LazyMotion, domAnimation } from 'framer-motion';
import { Toaster } from 'sonner';
import { getQueryClient } from '@/lib/query-client';

export function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      {/* `m` components + async-loaded features: ~5kB of motion up front
          instead of the full ~34kB bundle. strict = a stray `motion.` import fails loudly. */}
      <LazyMotion features={domAnimation} strict>
        {children}
      </LazyMotion>
      <Toaster position="bottom-center" richColors closeButton />
    </QueryClientProvider>
  );
}
