'use client';

import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { ApiError, messageFrom, userMessage } from '@/lib/api-error';

function filenameFrom(disposition: string | null): string {
  return disposition?.match(/filename="?([^"]+)"?/i)?.[1] ?? 'invitation.pdf';
}

/**
 * Downloads the printable card. Fetched (not a bare link) so a failure —
 * the backend's PDF renderer is rate-limited — shows a friendly toast
 * instead of saving an error body as "invitation.pdf".
 */
export function usePdfDownload(token: string) {
  const [downloading, setDownloading] = useState(false);

  const download = useCallback(async () => {
    if (downloading) return;
    setDownloading(true);
    const pending = toast.loading('Preparing your invitation card…');
    try {
      const res = await fetch(`/api/invite/${encodeURIComponent(token)}/pdf`, { cache: 'no-store' });
      if (!res.ok) throw new ApiError(res.status, messageFrom(await res.json().catch(() => null)));
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filenameFrom(res.headers.get('content-disposition'));
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success('Invitation card downloaded', { id: pending });
    } catch (error) {
      toast.error(userMessage(error), { id: pending });
    } finally {
      setDownloading(false);
    }
  }, [downloading, token]);

  return { download, downloading };
}
