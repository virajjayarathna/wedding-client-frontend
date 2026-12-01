import { NextResponse, type NextRequest } from 'next/server';
import { inviteResponseSchema } from '@/domain/invite';
import { backendFetch, invitePath } from '@/lib/backend.server';
import { clientIpFrom } from '@/lib/client-ip';
import { errorResponse } from '@/lib/route-response.server';

/**
 * Client-side refetch of the invite (TanStack Query). The first load is
 * server-rendered and hydrated; this only runs when the cache goes stale —
 * e.g. after an RSVP, or when the guest comes back to the tab.
 */
export async function GET(request: NextRequest, ctx: RouteContext<'/api/invite/[token]'>) {
  const { token } = await ctx.params;
  const path = invitePath(token);
  if (!path) return errorResponse(404);

  try {
    const res = await backendFetch(path, { clientIp: clientIpFrom(request.headers) });
    const body: unknown = await res.json().catch(() => null);
    if (!res.ok) return errorResponse(res.status, body);

    const parsed = inviteResponseSchema.safeParse(body);
    if (!parsed.success) return errorResponse(502);
    return NextResponse.json({ success: true, data: parsed.data.data });
  } catch {
    return errorResponse(502);
  }
}
