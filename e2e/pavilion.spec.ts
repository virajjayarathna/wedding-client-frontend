import { expect, test } from '@playwright/test';
import { TOKENS } from './support';

test.describe('gilded pavilion (template 4)', () => {
  test('opens from the medallion into its own invitation body', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.pavilion}`);
    await expect(page.getByRole('heading', { name: 'Dear Mr. & Mrs. Nuwan Silva' })).toBeVisible();
    await page.getByRole('button', { name: 'Open your invitation' }).click();

    await expect(page.getByRole('heading', { level: 1, name: /Sanduni.*&.*Ravindu/s })).toBeVisible();
    for (const title of ['Our Story', 'Order of the Day', 'Dress Code', 'Our Moments', 'The Venue', 'Will you join us']) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
    }
    // No bottom sheet or action bar on this template: the RSVP is inline.
    await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toHaveCount(0);
  });

  test('keyboard unfolds the date card', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.pavilion}`);
    await page.getByRole('button', { name: 'Open your invitation' }).click();
    const cover = page.getByRole('button', { name: /Unfold to see our wedding date/ });
    await cover.focus();
    await page.keyboard.press('Enter');
    // The cover leaves the accessibility tree and focus lands on the date itself.
    await expect(cover).toHaveCount(0);
    await expect(page.locator(':focus')).toContainText(/From \d/);
  });

  test('story chapters page forward', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.pavilion}`);
    await page.getByRole('button', { name: 'Open your invitation' }).click();
    await expect(page.getByRole('listitem', { name: 'Chapter 1 of 3' })).toContainText('rainy afternoon');
    const previous = page.getByRole('button', { name: 'Previous chapter' });
    await expect(previous).toBeDisabled();
    await page.getByRole('button', { name: 'Next chapter' }).click();
    await expect(previous).toBeEnabled();
  });

  test('inline RSVP sends an attending reply', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.pavilion}`);
    await page.getByRole('button', { name: 'Open your invitation' }).click();
    await page.getByText('Joyfully accepts').click();
    await page.getByRole('button', { name: 'Send my reply' }).click();
    await expect(page.getByRole('status').getByText('Thank you')).toBeVisible();
  });
});
