import { expect, test } from '@playwright/test';
import { TOKENS } from './support';

test.describe('golden heirloom (template 3)', () => {
  test('opens from the seal into its own invitation body', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.heirloom}`);
    await expect(page.getByRole('heading', { name: 'Dear Mr. & Mrs. Nuwan Silva' })).toBeVisible();
    await page.getByRole('button', { name: 'Open your invitation' }).click();

    await expect(page.getByRole('heading', { level: 1, name: /Sanduni.*&.*Ravindu/s })).toBeVisible();
    for (const title of ['Our Story', 'The Celebration', 'Dress Code', 'Photo Gallery', 'The Venue', 'Will you join us']) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
    }
    // No bottom sheet or action bar on this template: the RSVP is inline.
    await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toHaveCount(0);
  });

  test('keyboard reveals the scratch-off date', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.heirloom}`);
    await page.getByRole('button', { name: 'Open your invitation' }).click();
    const heart = page.getByRole('button', { name: 'Scratch here to find our wedding date' });
    await heart.focus();
    await page.keyboard.press('Enter');
    await expect(heart).toHaveAttribute('inert', '');
  });

  test('story book opens and pages forward', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.heirloom}`);
    await page.getByRole('button', { name: 'Open your invitation' }).click();
    await page.getByRole('button', { name: 'Open our story book' }).click();
    await expect(page.getByRole('group', { name: 'Page 1 of 3' })).toContainText('rainy afternoon');
    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(page.getByRole('group', { name: 'Page 2 of 3' })).toContainText('borrowed umbrella');
  });

  test('inline RSVP sends an attending reply', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.heirloom}`);
    await page.getByRole('button', { name: 'Open your invitation' }).click();
    await page.getByText('Joyfully accepts').click();
    // The mock keeps earlier replies (shared across projects), so the count may already be raised.
    await expect(page.getByRole('group', { name: 'Number of guests' })).toBeVisible();
    await expect(page.getByText(/we’ll save (a seat|\d+ seats) for you/)).toBeVisible();
    await page.getByRole('button', { name: 'Send my reply' }).click();
    await expect(page.getByRole('status').getByText('Thank you')).toBeVisible();
  });
});
