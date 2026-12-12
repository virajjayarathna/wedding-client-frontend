/**
 * Admin preview links — `/invite/pv_…` with a signed, short-lived token from
 * wedding-backend (common/preview-token.util). The admin's Style tab shows
 * these inside a phone frame, so they accept a few extras that real guest
 * links never do:
 *
 *  - `?template=` picks the opening screen (see welcome-template.ts);
 *  - `?guest=` sets the name on the opening screen, so the couple can see
 *    how "Dear Mr. & Mrs. Silva" fits before sending;
 *  - `?muted=1` starts with the music muted (the Style tab toggles it later
 *    over postMessage — see usePreviewBridge).
 *
 * Only these links may be framed, and only by the admin origin.
 */

export const PREVIEW_TOKEN_PREFIX = 'pv_';
const PREVIEW_PATH_RE = /^\/invite\/pv_[A-Za-z0-9_-]+\/?$/;
const MAX_GUEST_NAME = 80;

/** Message the admin page posts into the frame. */
export interface PreviewMessage {
  type: 'wd-preview';
  muted: boolean;
}

export function isAdminPreviewToken(token: string): boolean {
  return token.startsWith(PREVIEW_TOKEN_PREFIX);
}

/** True for the invite page of a preview token — the only page the admin may frame. */
export function isAdminPreviewPath(pathname: string): boolean {
  return PREVIEW_PATH_RE.test(pathname);
}

export interface AdminPreviewOptions {
  /** Name shown on the opening screen instead of the synthetic "Preview Guest". */
  guestName: string | null;
  muted: boolean;
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Reads the preview-only query options. React escapes the name; this only bounds it. */
export function parseAdminPreviewOptions(searchParams: Record<string, string | string[] | undefined>): AdminPreviewOptions {
  const rawName = first(searchParams.guest);
  const guestName = typeof rawName === 'string' ? rawName.replace(/\s+/g, ' ').trim().slice(0, MAX_GUEST_NAME) : '';
  return { guestName: guestName || null, muted: first(searchParams.muted) === '1' };
}

export function isPreviewMessage(data: unknown): data is PreviewMessage {
  return (
    typeof data === 'object' &&
    data !== null &&
    'type' in data &&
    data.type === 'wd-preview' &&
    'muted' in data &&
    typeof data.muted === 'boolean'
  );
}
