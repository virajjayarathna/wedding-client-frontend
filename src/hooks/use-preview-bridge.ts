'use client';

import { useEffect, useState } from 'react';
import { isPreviewMessage } from '@/domain/admin-preview';

/**
 * Live settings the admin's Style tab sends into its framed preview (today
 * only mute). `parentOrigin` is null on every real guest link, which makes
 * this a no-op; messages from any other origin are ignored.
 */
export function usePreviewBridge(parentOrigin: string | null, initialMuted: boolean) {
  const [muted, setMuted] = useState(initialMuted);

  useEffect(() => {
    if (!parentOrigin || window.parent === window) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== parentOrigin || event.source !== window.parent) return;
      if (isPreviewMessage(event.data)) setMuted(event.data.muted);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [parentOrigin]);

  return { muted };
}
