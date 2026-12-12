import { expect, test } from '@playwright/test';
import { TOKENS } from './support';

const ART = '**/templates/garden/garden-arch.webp*';
// The artwork is fetched through the Next image optimiser (/_next/image?url=…).
const artUrl = (url: URL) =>
  url.pathname.includes('/_next/image')
    ? (url.searchParams.get('url') ?? '').includes('garden-arch')
    : url.pathname.endsWith('garden-arch.webp');

test.describe('garden welcome (template 2)', () => {
  test('is used only for the configured wedding; others keep the envelope', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.garden}`);
    await expect(page.getByRole('button', { name: 'Open invitation' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open your invitation' })).toHaveCount(0);

    await page.goto(`/invite/${TOKENS.valid}`);
    await expect(page.getByRole('button', { name: 'Open your invitation' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open invitation' })).toHaveCount(0);
  });

  test("follows the wedding's own choice from the admin Style tab", async ({ page }) => {
    await page.goto(`/invite/${TOKENS.adminPicked}`);
    await expect(page.getByRole('button', { name: 'Open invitation' })).toBeVisible();
  });

  test('ignores ?template= on a real guest link in production', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.valid}?template=garden`);
    await expect(page.getByRole('button', { name: 'Open your invitation' })).toBeVisible();
  });

  test('reduced motion: tap goes straight to the hero', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.garden}`);
    await expect(page.getByRole('heading', { name: 'Mr. & Mrs. Nuwan Silva' })).toBeVisible();
    await page.getByRole('button', { name: 'Open invitation' }).click();
    await expect(page.getByRole('heading', { level: 1, name: /Amaya.*Kavin/s })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Skip animation' })).toHaveCount(0);
  });

  test('opens onto its own body: the painting stays, the sections follow', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.garden}`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Open invitation' }).click();
    await expect(page.getByRole('heading', { level: 1, name: /Amaya.*Kavin/s })).toBeVisible();
    await expect(page.getByRole('img', { name: /Painting of Amaya and Kavin/ })).toBeVisible();
    for (const title of ['Counting down', 'How it began', 'Photographs', 'Order of the day', 'The celebration', 'Kindly respond', 'Get in touch']) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toBeAttached();
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('photo row steps with its buttons, and the reply opens the RSVP sheet', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.garden}`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Open invitation' }).click();
    const previous = page.getByRole('button', { name: 'Previous photo' });
    await previous.scrollIntoViewIfNeeded();
    await expect(previous).toBeDisabled();
    await page.getByRole('button', { name: 'Next photo' }).click();
    await expect(page.getByText('2 of 6', { exact: true })).toBeVisible();
    await page.locator('#rsvp').getByRole('button', { name: /Respond now|Change my response/ }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test.describe('with motion', () => {
    test.use({ reducedMotion: 'no-preference' });

    const waitForArt = async (page: import('@playwright/test').Page) => {
      await expect
        .poll(() => page.locator('[data-phase] img').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
        .toBe(true);
    };

    test('plays the full sequence: names in ceremony order, then the invitation', async ({ page }) => {
      test.setTimeout(30_000);
      await page.goto(`/invite/${TOKENS.garden}`);
      await waitForArt(page);
      await page.getByRole('button', { name: 'Open invitation' }).click();
      await expect(page.getByRole('button', { name: 'Skip animation' })).toBeFocused();
      // Names (bride first for a wedding) appear over the garden…
      const names = page.locator('[data-phase="playing"]').getByText(/Amaya\s*&\s*Kavin/);
      await expect(names).toBeVisible();
      // …fully faded in, then held at full strength for at least a second
      // before the scene starts fading out. Measured per frame in the page.
      const heldMs = await page.evaluate(async () => {
        let full: number | null = null;
        for (;;) {
          await new Promise(requestAnimationFrame);
          const overlay = document.querySelector<HTMLElement>('[data-phase]');
          const label = overlay?.querySelector('p');
          if (!overlay || !label) return full === null ? -1 : performance.now() - full;
          if (full === null && Number(getComputedStyle(label).opacity) >= 0.99) full = performance.now();
          if (full !== null && Number(getComputedStyle(overlay).opacity) < 1) return performance.now() - full;
        }
      });
      expect(heldMs).toBeGreaterThanOrEqual(1_000);
      // …and the scene hands off to the hero after ~8s.
      await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toBeVisible({ timeout: 12_000 });
      await expect(page.getByRole('dialog')).toHaveCount(0);
    });

    test('homecoming puts the groom first and keeps long non-Latin names', async ({ page }) => {
      await page.goto(`/invite/${TOKENS.gardenHome}`);
      await waitForArt(page);
      await page.getByRole('button', { name: 'Open invitation' }).click();
      const names = page.locator('[data-phase="playing"] p').last();
      await expect(names).toHaveText(/^Kavindu Lakshan Senanayake Abeywardena\s*&\s*තිළිණි නිසංසලා වික්‍රමසිංහ$/);
      const box = await names.boundingBox();
      const viewport = page.viewportSize();
      expect(box && viewport && box.x >= 0 && box.x + box.width <= viewport.width + 1).toBeTruthy();
    });

    test('Skip animation hands off once, straight to the invitation', async ({ page }) => {
      await page.goto(`/invite/${TOKENS.garden}`);
      await waitForArt(page);
      const open = page.getByRole('button', { name: 'Open invitation' });
      // A double tap must not carry over into Skip (it sits where Open was).
      await open.dblclick();
      const skip = page.getByRole('button', { name: 'Skip animation' });
      await page.waitForTimeout(1_000);
      await expect(skip).toBeVisible();
      await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toHaveCount(0);
      await skip.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toBeVisible({ timeout: 3_000 });
      await expect(page.getByRole('heading', { level: 1, name: /Amaya.*Kavin/s })).toBeVisible();
    });

    test('missing artwork: token fallback, and the tap continues without waiting', async ({ page }) => {
      await page.route(artUrl, (route) => route.abort());
      await page.route(ART, (route) => route.abort());
      await page.goto(`/invite/${TOKENS.garden}`);
      await expect(page.locator('[data-phase] img')).toHaveCount(0);
      await page.getByRole('button', { name: 'Open invitation' }).click();
      await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toBeVisible({ timeout: 3_000 });
    });
  });
});
