import { expect, test, type Locator, type Page } from '@playwright/test';
import { openInvite, TOKENS } from './support';

/** Template 1's photo album: the page turn, by button, key and drag. */

async function findAlbum(page: Page) {
  const album = page.getByRole('group', { name: /Photo album/ });
  await page.locator('#gallery').scrollIntoViewIfNeeded();
  await expect(album).toBeVisible();
  await album.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  return album;
}

/** Pull from the outer edge of the right-hand page, `share` of the album's width to the left. */
async function pull(page: Page, album: Locator, share: number) {
  const box = (await album.boundingBox())!;
  const x = box.x + box.width * 0.9;
  const y = box.y + box.height * 0.6;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - box.width * share, y - 10, { steps: 12 });
  // Hold still, so that letting go is not a flick.
  await page.waitForTimeout(150);
  await page.mouse.up();
}

for (const motion of ['no-preference', 'reduce'] as const) {
  test.describe(`album, motion: ${motion}`, () => {
    test.use({ contextOptions: { reducedMotion: motion } });

    test('opens, turns and closes', async ({ page }) => {
      await openInvite(page, TOKENS.valid);
      const album = await findAlbum(page);
      const gallery = page.locator('#gallery');

      await expect(gallery.getByText('Tap the cover to open')).toBeVisible();
      await gallery.getByRole('button', { name: 'Next page' }).click();
      await expect(gallery.getByText('Page 1 of 8')).toBeVisible();

      await album.focus();
      await page.keyboard.press('End');
      await expect(gallery.getByText('The end')).toBeVisible();
      await gallery.getByRole('button', { name: 'Back to the cover' }).click();
      await expect(gallery.getByText('Tap the cover to open')).toBeVisible();
    });

    test('a page pulled far enough turns, and one barely moved falls back', async ({ page }) => {
      await openInvite(page, TOKENS.valid);
      const album = await findAlbum(page);
      const gallery = page.locator('#gallery');
      await gallery.getByRole('button', { name: 'Next page' }).click();
      const first = gallery.getByText('Page 1 of 8');
      await expect(first).toBeVisible();
      // Let the cover land and the album finish settling in.
      await page.waitForTimeout(2200);

      await pull(page, album, 0.04);
      await expect(first).toBeVisible();
      await pull(page, album, 0.7);
      await expect(gallery.getByText(/Pages? 2/)).toBeVisible();
    });
  });
}
