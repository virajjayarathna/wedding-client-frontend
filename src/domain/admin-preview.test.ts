import { describe, expect, it } from 'vitest';
import { isAdminPreviewPath, isAdminPreviewToken, isPreviewMessage, parseAdminPreviewOptions } from './admin-preview';

describe('admin preview links', () => {
  it('recognises preview tokens and only their invite page', () => {
    expect(isAdminPreviewToken('pv_abc')).toBe(true);
    expect(isAdminPreviewToken('amaya-kavin')).toBe(false);
    expect(isAdminPreviewPath('/invite/pv_Abc-123_x')).toBe(true);
    expect(isAdminPreviewPath('/invite/amaya-kavin')).toBe(false);
    expect(isAdminPreviewPath('/invite/pv_abc/pdf')).toBe(false);
    expect(isAdminPreviewPath('/api/invite/pv_abc')).toBe(false);
  });

  it('reads a bounded guest name and the muted flag', () => {
    expect(parseAdminPreviewOptions({ guest: '  Mr.   & Mrs. Silva ', muted: '1' })).toEqual({
      guestName: 'Mr. & Mrs. Silva',
      muted: true,
    });
    expect(parseAdminPreviewOptions({})).toEqual({ guestName: null, muted: false });
    expect(parseAdminPreviewOptions({ guest: '   ' }).guestName).toBeNull();
    expect(parseAdminPreviewOptions({ guest: 'x'.repeat(200) }).guestName).toHaveLength(80);
    expect(parseAdminPreviewOptions({ guest: ['A', 'B'], muted: 'yes' })).toEqual({ guestName: 'A', muted: false });
  });

  it('accepts only well-formed preview messages', () => {
    expect(isPreviewMessage({ type: 'wd-preview', muted: true })).toBe(true);
    expect(isPreviewMessage({ type: 'wd-preview', muted: 'true' })).toBe(false);
    expect(isPreviewMessage({ type: 'other', muted: true })).toBe(false);
    expect(isPreviewMessage(null)).toBe(false);
  });
});
