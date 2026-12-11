import { expect, test, type Page } from '@playwright/test';
import { TOKENS } from './support';

/** Load the invite, wait for hydration (a tap before it is a no-op), then crack the seal. */
async function openCrimson(page: Page) {
  await page.goto(`/invite/${TOKENS.crimson}`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Open your invitation' }).click();
}

test.describe('crimson seal (template 5)', () => {
  test('cracks the seal open into its own invitation body', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.crimson}`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Dear Mr. & Mrs. Nuwan Silva' })).toBeVisible();
    await page.getByRole('button', { name: 'Open your invitation' }).click();

    await expect(page.getByRole('heading', { level: 1, name: /Dinithi/ })).toBeVisible();
    for (const title of ['Our Story', 'The Celebration', 'Dress Code', 'Photo Gallery', 'The Venue', 'Will you join us']) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
    }
    // No bottom sheet or action bar on this template: the RSVP is inline.
    await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toHaveCount(0);
  });

  test('keyboard reveals the scratch-off date', async ({ page }) => {
    await openCrimson(page);
    const heart = page.getByRole('button', { name: 'Scratch here to find our homecoming date' });
    await heart.focus();
    await page.keyboard.press('Enter');
    await expect(heart).toHaveAttribute('inert', '');
  });

  test('story book opens and flips its pages', async ({ page }) => {
    await openCrimson(page);
    await page.getByRole('button', { name: 'Open our story book' }).click();
    await expect(page.getByRole('group', { name: 'Page 1 of 3' })).toContainText('birthday dinner');
    const previous = page.getByRole('button', { name: 'Previous page' });
    await expect(previous).toBeDisabled();
    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(previous).toBeEnabled();
    await expect(page.getByRole('group', { name: 'Page 2 of 3' })).toContainText('borrowed umbrella');
  });

  test('inline RSVP sends an attending reply', async ({ page }) => {
    await openCrimson(page);
    await page.getByText('Joyfully accepts').click();
    // The mock keeps earlier replies (shared across projects), so the count may already be raised.
    await expect(page.getByText(/we’ll save (a seat|\d+ seats) for you/)).toBeVisible();
    await page.getByRole('button', { name: 'Send my reply' }).click();
    await expect(page.getByRole('status').getByText('Thank you')).toBeVisible();
  });

  test('reduced motion skips the animation but keeps everything reachable', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openCrimson(page);
    await expect(page.getByRole('heading', { level: 2, name: 'Our Story' })).toBeVisible();
    await expect(page.getByText('Evening formal')).toBeVisible();
  });
});
