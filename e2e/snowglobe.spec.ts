import { expect, test, type Page } from '@playwright/test';
import { TOKENS } from './support';

const SHAKE = { name: 'Shake the snow globe' };

/** Load the invite, wait for hydration (a tap before it is a no-op), then shake the globe. */
async function openGlobe(page: Page, token: string = TOKENS.snowglobe) {
  await page.goto(`/invite/${token}`, { waitUntil: 'networkidle' });
  await page.getByRole('button', SHAKE).click();
  await expect(page.getByRole('dialog')).toHaveCount(0); // the guest's name on the dialog is an h1 too
  await expect(page.getByRole('heading', { level: 1, name: /&/ })).toBeVisible();
}

test.describe('winter snow globe (template 7)', () => {
  test('the globe opens onto its own invitation body', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.snowglobe}`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { level: 1, name: 'Mr. & Mrs. Nuwan Silva' })).toBeVisible();
    await page.getByRole('button', SHAKE).click();

    await expect(page.getByRole('heading', { level: 1, name: 'Nethmi & Yasas' })).toBeVisible();
    for (const title of [
      'Dear Mr. & Mrs. Nuwan Silva,',
      'Until we gather',
      'The celebration',
      'Where we gather',
      'What to wear',
      'Our story',
      'Photographs',
      'Will you join us',
    ]) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
    }
    await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toHaveCount(0);
  });

  test('never scrolls sideways, whatever the data, down to a 320px phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    for (const token of [TOKENS.snowglobe, TOKENS.snowglobeMidnight, TOKENS.snowglobeBare]) {
      await openGlobe(page, token);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, token).toBeLessThanOrEqual(0);
    }
  });

  test('the opening fits a small phone, longest name included', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(`/invite/${TOKENS.snowglobeMidnight}`, { waitUntil: 'networkidle' });
    await expect(page.getByText('An invitation for')).toBeInViewport({ ratio: 1 });
    await expect(page.getByText(SHAKE.name)).toBeInViewport({ ratio: 1 });
  });

  test('sections without data drop out, and so do their tabs', async ({ page }) => {
    await openGlobe(page, TOKENS.snowglobeBare);
    for (const title of ['Where we gather', 'What to wear', 'Our story', 'Photographs']) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toHaveCount(0);
    }
    await expect(page.getByRole('heading', { level: 2, name: 'The celebration' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Invitation sections' }).getByRole('link')).toHaveCount(3);
  });

  test('the tab bar goes to a section and marks it', async ({ page }) => {
    await openGlobe(page);
    const tabs = page.getByRole('navigation', { name: 'Invitation sections' });
    await expect(tabs.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'location');
    await tabs.getByRole('link', { name: 'Venue' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Where we gather' })).toBeInViewport();
    await expect(tabs.getByRole('link', { name: 'Venue' })).toHaveAttribute('aria-current', 'location');
    await expect(tabs.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current', 'location');
  });

  test('photos open full screen on the one tapped, and close again', async ({ page }) => {
    await openGlobe(page);
    await page.getByRole('button', { name: 'Open photo 3 of 6' }).click();
    const viewer = page.getByRole('dialog', { name: 'Photos of Nethmi and Yasas' });
    await expect(viewer.getByText('3 of 6', { exact: true })).toBeVisible();
    await viewer.getByRole('button', { name: 'Close photos' }).click();
    await expect(viewer).toHaveCount(0);

    await page.getByRole('button', { name: 'Open photo 1 of 6' }).click();
    await expect(viewer).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(viewer).toHaveCount(0);
    // The page behind is unlocked again.
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
  });

  test('inline RSVP sends an attending reply', async ({ page }) => {
    await openGlobe(page);
    await page.getByText('Joyfully accepts').click();
    await page.getByRole('button', { name: 'Send my reply' }).click();
    await expect(page.getByRole('status').getByText('Thank you')).toBeVisible();
  });

  test('with motion on, the globe is shaken and hands over once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(`/invite/${TOKENS.snowglobe}`, { waitUntil: 'networkidle' });
    await page.getByRole('button', SHAKE).click();
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 6000 });
    await expect(page.getByRole('heading', { level: 1, name: 'Nethmi & Yasas' })).toBeVisible();
    // The page behind is unlocked again.
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  });
});
