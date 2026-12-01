import type { NextRequest } from 'next/server';
import { backendFetch, invitePath } from '@/lib/backend.server';
import { clientIpFrom } from '@/lib/client-ip';
import { errorResponse } from '@/lib/route-response.server';

// Only these characters survive into the download filename header.
const SAFE_FILENAME = /[^A-Za-z0-9 ._&-]/g;

function filenameFrom(disposition: string | null): string {
  const match = disposition?.match(/filename="?([^"]+)"?/i);
  const cleaned = match?.[1]?.replace(SAFE_FILENAME, '').trim();
  return cleaned && cleaned.toLowerCase().endsWith('.pdf') ? cleaned : 'invitation.pdf';
}

export async function GET(request: NextRequest, ctx: RouteContext<'/api/invite/[token]/pdf'>) {
  const { token } = await ctx.params;
  const path = invitePath(token, '/pdf');
  if (!path) return errorResponse(404);

  try {
    // PDF rendering launches headless Chromium on the backend — give it longer.
    const res = await backendFetch(path, { clientIp: clientIpFrom(request.headers), signal: AbortSignal.timeout(45_000) });
    if (!res.ok || !res.body) {
      const body: unknown = await res.json().catch(() => null);
      return errorResponse(res.status, body);
    }
    if (!res.headers.get('content-type')?.includes('application/pdf')) return errorResponse(502);

    return new Response(res.body, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filenameFrom(res.headers.get('content-disposition'))}"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return errorResponse(502);
  }
}
