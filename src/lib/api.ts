// Temporary fetch shim replacing axios until the Phase 3 data layer lands.
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/v1';

async function request<T>(path: string, init?: RequestInit): Promise<{ data: T }> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const message = (body as { message?: unknown } | null)?.message;
    throw new Error(typeof message === 'string' ? message : 'Request failed');
  }
  return { data: body as T };
}

export const api = {
  get: <T = unknown>(path: string) => request<T>(path),
  post: <T = unknown>(path: string, body: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
};

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred';
}

export default api;
