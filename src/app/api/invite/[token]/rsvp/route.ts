import { NextResponse, type NextRequest } from 'next/server';
import { rsvpRequestSchema } from '@/domain/rsvp';
import { backendFetch, invitePath } from '@/lib/backend.server';
import { clientIpFrom } from '@/lib/client-ip';
import { errorResponse } from '@/lib/route-response.server';

const MAX_BODY_BYTES = 4_096;

export async function POST(request: NextRequest, ctx: RouteContext<'/api/invite/[token]/rsvp'>) {
  const { token } = await ctx.params;
  const path = invitePath(token, '/rsvp');
  if (!path) return errorResponse(404);

  // CSRF: a cross-site form/fetch can't set application/json without a
  // preflight, and a browser always sends Origin on POST — reject foreign ones.
  const origin = request.headers.get('origin');
  if (origin && origin !== request.nextUrl.origin) return errorResponse(403);
  if (!request.headers.get('content-type')?.includes('application/json')) return errorResponse(400);

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return errorResponse(400);

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return errorResponse(400);
  }
  const parsed = rsvpRequestSchema.safeParse(json);
  if (!parsed.success) return errorResponse(400);

  try {
    const res = await backendFetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
      clientIp: clientIpFrom(request.headers),
    });
    const body: unknown = await res.json().catch(() => null);
    if (!res.ok) return errorResponse(res.status, body);
    return NextResponse.json({ success: true });
  } catch {
    return errorResponse(502);
  }
}
