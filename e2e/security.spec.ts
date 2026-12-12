import { expect, test } from '@playwright/test';
import { TOKENS, openInvite } from './support';

test.describe('security headers', () => {
  test('invite pages ship a nonce CSP and lock-down headers', async ({ page }) => {
    const response = await page.goto(`/invite/${TOKENS.valid}`);
    const headers = response?.headers() ?? {};
    const csp = headers['content-security-policy'] ?? '';
    expect(csp).toMatch(/script-src 'self' 'nonce-[A-Za-z0-9+/=]+' 'strict-dynamic'/);
    expect(csp).not.toMatch(/script-src[^;]*unsafe-inline/);
    expect(csp).toContain("connect-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(headers['referrer-policy']).toBe('no-referrer');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-robots-tag']).toContain('noindex');
    expect(headers['cache-control']).toContain('no-store');
    expect(headers['x-powered-by']).toBeUndefined();
  });

  test('only admin preview links may be framed, and only by the admin origin', async ({ page }) => {
    const response = await page.goto('/invite/pv_e2eSignedPreview?guest=Mr.%20%26%20Mrs.%20Silva&template=heirloom');
    const headers = response?.headers() ?? {};
    expect(headers['content-security-policy']).toContain('frame-ancestors https://admin.example.test');
    expect(headers['x-frame-options']).toBeUndefined();
    await expect(page.getByRole('heading', { name: /Mr\. & Mrs\. Silva/ }).first()).toBeVisible();
  });

  test('robots.txt keeps search crawlers out but lets link-preview bots in', async ({ request }) => {
    const body = await (await request.get('/robots.txt')).text();
    expect(body).toMatch(/User-Agent: \*\s+Disallow: \//i);
    expect(body).toContain('facebookexternalhit');
  });

  test('per-guest Open Graph card is rendered for WhatsApp', async ({ request }) => {
    const html = await (await request.get(`/invite/${TOKENS.valid}`)).text();
    expect(html).toContain('<meta property="og:title" content="Ruwanthi &amp; Kasun&#x27;s Wedding"');
    expect(html).toMatch(/<meta property="og:image" content="[^"]+"/);
  });
});

test.describe('hostile wedding data', () => {
  test('neutralises javascript: links, HTML in names and CSS injection', async ({ page }) => {
    const dialogs: string[] = [];
    page.on('dialog', (dialog) => {
      dialogs.push(dialog.message());
      void dialog.dismiss();
    });

    await openInvite(page, TOKENS.xss);

    await expect(page.getByRole('heading', { name: /<img src=x onerror=alert\(1\)>/ })).toHaveCount(0);
    await expect(page.getByText('Mr. & Mrs. <img src=x onerror=alert(1)> Silva').first()).toBeAttached();
    expect(await page.locator('a[href^="javascript:" i]').count()).toBe(0);
    await expect(page.getByRole('link', { name: 'Get directions' })).toHaveCount(0);

    const themeCss = await page.locator('#wedding-theme').textContent();
    expect(themeCss).not.toMatch(/[<>]|alert|display:/i);
    expect(dialogs).toEqual([]);
  });
});

test.describe('backend isolation', () => {
  test('the browser cannot reach the API origin directly', async ({ page }) => {
    await openInvite(page, TOKENS.valid);
    const reached = await page.evaluate(async () => {
      try {
        await fetch('http://localhost:4100/v1/invite/valid-token-0001');
        return true;
      } catch {
        return false;
      }
    });
    expect(reached).toBe(false);
  });

  test('RSVP route rejects cross-site posts', async ({ request }) => {
    const response = await request.post(`/api/invite/${TOKENS.valid}/rsvp`, {
      headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' },
      data: { rsvpStatus: 'DECLINING' },
    });
    expect(response.status()).toBe(403);
  });

  test('error responses never leak backend internals', async ({ request }) => {
    const response = await request.get('/api/invite/..%2F..%2Fadmin');
    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ success: false, message: 'This invitation link is invalid or has expired.' });
  });
});
