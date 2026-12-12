import { expect, test, type Page } from '@playwright/test';
import { TOKENS } from './support';

const SEAL = { name: 'Tap the seal to open' };

/** Load the invite, wait for hydration (a tap before it is a no-op), then break the seal. */
async function open(page: Page, token: string = TOKENS.silk) {
  await page.goto(`/invite/${token}`, { waitUntil: 'networkidle' });
  await page.getByRole('button', SEAL).click();
  await expect(page.getByRole('dialog')).toHaveCount(0); // the guest's line on the dialog is an h1 too
  await expect(page.getByRole('heading', { level: 1, name: / and / })).toBeVisible();
}

test.describe('sage & silk (template 9)', () => {
  test('the seal opens onto its own invitation body', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.silk}`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { level: 1, name: 'Dear Mr. & Mrs. Nuwan Silva' })).toBeVisible();
    await expect(page.getByText('You are invited', { exact: true })).toBeVisible();
    await page.getByRole('button', SEAL).click();

    await expect(page.getByRole('heading', { level: 1, name: 'Nethmi and Kavindu' })).toBeVisible();
    await expect(page.getByText('Together with their families', { exact: true })).toBeVisible();
    for (const title of ['Our celebration', 'Married', 'Our Story', 'The Details', 'Photo Gallery', 'The Location', 'Will you join us', 'Save the date']) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
    }
    await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toHaveCount(0);
  });

  test('the story reads a leading year and a short title off each moment', async ({ page }) => {
    await open(page);
    const story = page.locator('#story');
    await expect(story.getByRole('listitem')).toHaveCount(4);
    await expect(story.getByRole('listitem').first()).toContainText('2019');
    await expect(story.getByRole('heading', { level: 3, name: 'We Met' })).toBeVisible();
    await expect(story.getByText('A chance introduction through friends', { exact: false })).toBeVisible();
  });

  test('the details list the ceremony and each entry of the day', async ({ page }) => {
    await open(page);
    const details = page.locator('#details');
    await expect(details.getByRole('heading', { level: 3, name: 'Ceremony' })).toBeVisible();
    await expect(details.getByRole('heading', { level: 3, name: 'Reception' })).toBeVisible();
    await expect(details.getByText('Dinner, dancing & a little magic')).toBeVisible();
    await expect(details.getByRole('heading', { level: 3, name: 'Dress code' })).toBeVisible();
  });

  test('never scrolls sideways, whatever the data, down to a 320px phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    for (const token of [TOKENS.silk, TOKENS.silkMidnight, TOKENS.silkBare]) {
      await open(page, token);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, token).toBeLessThanOrEqual(0);
    }
  });

  test('the opening fits a small phone, longest names included', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(`/invite/${TOKENS.silkMidnight}`, { waitUntil: 'networkidle' });
    await expect(page.getByText('You are invited', { exact: true })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', SEAL)).toBeInViewport({ ratio: 1 });
  });

  test('sections without data drop out, and so do their tabs and tiles', async ({ page }) => {
    await open(page, TOKENS.silkBare);
    for (const title of ['Our Story', 'Photo Gallery', 'The Location']) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toHaveCount(0);
    }
    await expect(page.getByRole('heading', { level: 2, name: 'The Details' })).toBeVisible();
    await expect(page.locator('#explore').getByRole('link')).toHaveCount(3);
    // Home, Details and the RSVP button.
    await expect(page.getByRole('navigation', { name: 'Invitation sections' }).getByRole('link')).toHaveCount(3);
  });

  test('the tab bar goes to a section and marks it', async ({ page }) => {
    await open(page);
    const tabs = page.getByRole('navigation', { name: 'Invitation sections' });
    await expect(tabs.getByRole('link')).toHaveCount(5);
    await expect(tabs.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'location');
    await tabs.getByRole('link', { name: 'Location' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'The Location' })).toBeInViewport();
    await expect(tabs.getByRole('link', { name: 'Location' })).toHaveAttribute('aria-current', 'location');
    await expect(tabs.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current', 'location');
  });

  test('save our date opens onto the calendar buttons', async ({ page }) => {
    await open(page);
    const toggle = page.getByRole('button', { name: /Save Our Date/ });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    const panel = page.locator(`[id="${await toggle.getAttribute('aria-controls')}"]`);
    await expect(panel).toHaveAttribute('inert', '');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).not.toHaveAttribute('inert');
    await expect(page.getByRole('link', { name: 'Google Calendar' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Apple / Outlook' })).toBeVisible();
  });

  test('photos open full screen on the one tapped, step, and close again', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Open photo 3 of 6' }).click();
    const viewer = page.getByRole('dialog', { name: 'Photos of Nethmi and Kavindu' });
    await expect(viewer.getByText('3 of 6', { exact: true })).toBeVisible();
    await viewer.getByRole('button', { name: 'Next photo' }).click();
    await expect(viewer.getByText('4 of 6', { exact: true })).toBeVisible();
    await viewer.getByRole('button', { name: 'Close photos' }).click();
    await expect(viewer).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
  });

  test('inline RSVP sends an attending reply', async ({ page }) => {
    await open(page);
    await page.getByText('Joyfully accepts').click();
    await page.getByRole('button', { name: 'Send my reply' }).click();
    await expect(page.getByRole('status').getByText('Thank you')).toBeVisible();
  });

  test('with motion on, the seal breaks and hands over once; Skip ends it early', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(`/invite/${TOKENS.silk}`, { waitUntil: 'networkidle' });
    await page.getByRole('button', SEAL).click();
    await page.getByRole('button', { name: 'Skip' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 2000 });
    await expect(page.getByRole('heading', { level: 1, name: 'Nethmi and Kavindu' })).toBeVisible();
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    await page.goto(`/invite/${TOKENS.silk}`, { waitUntil: 'networkidle' });
    await page.getByRole('button', SEAL).click();
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 6000 });
    await expect(page.getByRole('heading', { level: 1, name: 'Nethmi and Kavindu' })).toBeVisible();
  });
});
