import { expect, test, type Page } from '@playwright/test';
import { TOKENS } from './support';

/** Load the invite, wait for hydration (a tap before it is a no-op), then light the lantern. */
async function openLantern(page: Page, token: string = TOKENS.lantern) {
  await page.goto(`/invite/${token}`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Light the lantern' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0); // the guest's name on the dialog is an h1 too
  await expect(page.getByRole('heading', { level: 1, name: /&/ })).toBeVisible();
}

test.describe('lantern dusk (template 6)', () => {
  test('the lantern opens onto its own invitation body', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.lantern}`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { level: 1, name: 'Mr. & Mrs. Nuwan Silva' })).toBeVisible();
    await page.getByRole('button', { name: 'Light the lantern' }).click();

    await expect(page.getByRole('heading', { level: 1, name: 'Senuri & Ashan' })).toBeVisible();
    for (const title of ['Dear Mr. & Mrs. Nuwan Silva,', 'The celebration', 'Where to find us', 'What to wear', 'Our story', 'Photographs', 'Will you join us']) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
    }
    await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toHaveCount(0);
  });

  test('never scrolls sideways, whatever the data', async ({ page }) => {
    for (const token of [TOKENS.lantern, TOKENS.lanternMidnight, TOKENS.lanternBare]) {
      await openLantern(page, token);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, token).toBeLessThanOrEqual(0);
    }
  });

  test('sections without data drop out', async ({ page }) => {
    await openLantern(page, TOKENS.lanternBare);
    for (const title of ['Where to find us', 'What to wear', 'Our story', 'Photographs']) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toHaveCount(0);
    }
    await expect(page.getByRole('heading', { level: 2, name: 'The celebration' })).toBeVisible();
  });

  test('photo reel steps through with its buttons', async ({ page }) => {
    await openLantern(page);
    const previous = page.getByRole('button', { name: 'Previous photo' });
    await expect(previous).toBeDisabled();
    await page.getByRole('button', { name: 'Next photo' }).click();
    await expect(page.getByText('2 of 6', { exact: true })).toBeVisible();
    await expect(previous).toBeEnabled();
  });

  test('the dock waits for the hero to pass and steps aside for the form', async ({ page }) => {
    await openLantern(page);
    const dock = page.locator('nav[aria-label="Quick links"]');
    await expect(dock).toHaveAttribute('inert', '');
    await page.getByRole('heading', { level: 2, name: 'The celebration' }).scrollIntoViewIfNeeded();
    await expect(dock).not.toHaveAttribute('inert', '');
    // Reads "Your reply" once this guest has answered (the mock keeps replies across tests).
    await dock.getByRole('link', { name: /^(RSVP|Your reply)$/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Will you join us' })).toBeInViewport();
    await expect(dock).toHaveAttribute('inert', '');
  });

  test('inline RSVP sends an attending reply', async ({ page }) => {
    await openLantern(page);
    await page.getByText('Joyfully accepts').click();
    await page.getByRole('button', { name: 'Send my reply' }).click();
    await expect(page.getByRole('status').getByText('Thank you')).toBeVisible();
  });

  test('with motion on, the light spreads and hands over once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(`/invite/${TOKENS.lantern}`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Light the lantern' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 5000 });
    await expect(page.getByRole('heading', { level: 1, name: 'Senuri & Ashan' })).toBeVisible();
    // The page behind is unlocked again.
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  });
});
