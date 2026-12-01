// @vitest-environment node
import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const backendFetch = vi.fn<(path: string, init?: Record<string, unknown>) => Promise<Response>>();
vi.mock('@/lib/backend.server', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/backend.server')>();
  return { ...actual, backendFetch: (path: string, init?: Record<string, unknown>) => backendFetch(path, init) };
});

const { POST } = await import('./route');

const TOKEN = 'valid-token-0001';
const ORIGIN = 'https://invite.example.com';

function request(body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(`${ORIGIN}/api/invite/${TOKEN}/rsvp`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: ORIGIN, 'x-real-ip': '203.0.113.9', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

const ctx = (token = TOKEN) => ({ params: Promise.resolve({ token }) }) as never;

describe('POST /api/invite/[token]/rsvp', () => {
  beforeEach(() => {
    backendFetch.mockReset();
    backendFetch.mockResolvedValue(Response.json({ success: true }));
  });

  it('forwards a valid RSVP with the guest IP', async () => {
    const res = await POST(request({ rsvpStatus: 'ATTENDING', attendingCount: 2 }), ctx());
    expect(res.status).toBe(200);
    expect(backendFetch).toHaveBeenCalledWith(`/invite/${TOKEN}/rsvp`, expect.objectContaining({ method: 'POST', clientIp: '203.0.113.9' }));
  });

  it('rejects a cross-site origin (CSRF)', async () => {
    const res = await POST(request({ rsvpStatus: 'ATTENDING' }, { origin: 'https://evil.example' }), ctx());
    expect(res.status).toBe(403);
    expect(backendFetch).not.toHaveBeenCalled();
  });

  it('rejects non-JSON bodies, oversized bodies and invalid answers', async () => {
    const form = new NextRequest(`${ORIGIN}/api/invite/${TOKEN}/rsvp`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded', origin: ORIGIN },
      body: 'rsvpStatus=ATTENDING',
    });
    expect((await POST(form, ctx())).status).toBe(400);
    expect((await POST(request({ rsvpStatus: 'ATTENDING', notes: 'x'.repeat(5000) }), ctx())).status).toBe(400);
    expect((await POST(request({ rsvpStatus: 'MAYBE_NOT' }), ctx())).status).toBe(400);
    expect((await POST(request('{not json'), ctx())).status).toBe(400);
    expect(backendFetch).not.toHaveBeenCalled();
  });

  it('rejects implausible tokens without calling the backend', async () => {
    const res = await POST(request({ rsvpStatus: 'DECLINING' }), ctx('../../admin'));
    expect(res.status).toBe(404);
    expect(backendFetch).not.toHaveBeenCalled();
  });

  it('relays curated backend errors but hides 5xx details', async () => {
    backendFetch.mockResolvedValueOnce(Response.json({ message: 'The RSVP deadline has passed.' }, { status: 403 }));
    const closed = await POST(request({ rsvpStatus: 'DECLINING' }), ctx());
    expect(closed.status).toBe(403);
    expect(await closed.json()).toMatchObject({ message: 'The RSVP deadline has passed.' });

    backendFetch.mockResolvedValueOnce(Response.json({ message: 'TypeError at prisma.ts:12' }, { status: 500 }));
    const broken = await POST(request({ rsvpStatus: 'DECLINING' }), ctx());
    expect(broken.status).toBe(500);
    expect(JSON.stringify(await broken.json())).not.toContain('prisma');
  });

  it('answers 502 when the backend is unreachable', async () => {
    backendFetch.mockRejectedValueOnce(new TypeError('fetch failed'));
    expect((await POST(request({ rsvpStatus: 'DECLINING' }), ctx())).status).toBe(502);
  });
});
