import { expect, test, type Page } from '@playwright/test';
import { TOKENS } from './support';

const ENTER = { name: 'Tap to enter' };

/** Load the invite, wait for hydration (a tap before it is a no-op), then step through the door. */
async function enter(page: Page, token: string = TOKENS.enchanted) {
  await page.goto(`/invite/${token}`, { waitUntil: 'networkidle' });
  await page.getByRole('button', ENTER).click();
  await expect(page.getByRole('dialog')).toHaveCount(0); // the guest's line on the dialog is an h1 too
  await expect(page.getByRole('heading', { level: 1, name: /&/ })).toBeVisible();
}

test.describe('enchanted door (template 8)', () => {
  test('the door opens onto its own invitation body', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.enchanted}`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { level: 1, name: 'Dear Mr. & Mrs. Nuwan Silva,' })).toBeVisible();
    await page.getByRole('button', ENTER).click();

    await expect(page.getByRole('heading', { level: 1, name: 'Dinuka & Amaya' })).toBeVisible();
    await expect(page.getByText('The homecoming reception of', { exact: true })).toBeVisible();
    for (const title of [
      'Dear Mr. & Mrs. Nuwan Silva,',
      'Two Hearts, One Celebration',
      'Counting the Days',
      'Homecoming Reception',
      'Dress Code',
      'Captured Moments',
      'The Venue',
      'Will you join us',
    ]) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
    }
    await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toHaveCount(0);
  });

  test('the story puts a leading year on its medallion and keeps it for screen readers', async ({ page }) => {
    await enter(page);
    const story = page.locator('#story');
    await expect(story.getByRole('listitem')).toHaveCount(4);
    await expect(story.getByRole('listitem').first()).toContainText('2019: A chance meeting');
    await expect(story.getByText('And so, forever begins.')).toBeVisible();
  });

  test('never scrolls sideways, whatever the data, down to a 320px phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    for (const token of [TOKENS.enchanted, TOKENS.enchantedMidnight, TOKENS.enchantedBare]) {
      await enter(page, token);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, token).toBeLessThanOrEqual(0);
    }
  });

  test('the opening fits a small phone, longest names included', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(`/invite/${TOKENS.enchantedMidnight}`, { waitUntil: 'networkidle' });
    await expect(page.getByText('An invitation', { exact: true })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', ENTER)).toBeInViewport({ ratio: 1 });
  });

  test('sections without data drop out, and so do their tabs', async ({ page }) => {
    await enter(page, TOKENS.enchantedBare);
    for (const title of ['Two Hearts, One Celebration', 'Dress Code', 'Captured Moments', 'The Venue']) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toHaveCount(0);
    }
    await expect(page.getByRole('heading', { level: 2, name: 'Wedding Ceremony' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Order of the Day' })).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'Invitation sections' }).getByRole('link')).toHaveCount(3);
  });

  test('the tab bar goes to a section and marks it', async ({ page }) => {
    await enter(page);
    const tabs = page.getByRole('navigation', { name: 'Invitation sections' });
    await expect(tabs.getByRole('link')).toHaveCount(6);
    await expect(tabs.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'location');
    await tabs.getByRole('link', { name: 'Venue' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'The Venue' })).toBeInViewport();
    await expect(tabs.getByRole('link', { name: 'Venue' })).toHaveAttribute('aria-current', 'location');
    await expect(tabs.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current', 'location');
  });

  test('save the date opens onto the calendar buttons', async ({ page }) => {
    await enter(page);
    const toggle = page.getByRole('button', { name: /Save the Date/ });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    // Folded away and inert while closed, so nothing in it can be tabbed to.
    const panel = page.locator(`[id="${await toggle.getAttribute('aria-controls')}"]`);
    await expect(panel).toHaveAttribute('inert', '');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).not.toHaveAttribute('inert');
    await expect(page.getByRole('link', { name: 'Google Calendar' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Apple / Outlook' })).toBeVisible();
  });

  test('photos open full screen on the one tapped, step, and close again', async ({ page }) => {
    await enter(page);
    await page.getByRole('button', { name: 'Open photo 3 of 6' }).click();
    const viewer = page.getByRole('dialog', { name: 'Photos of Dinuka and Amaya' });
    await expect(viewer.getByText('3 of 6', { exact: true })).toBeVisible();
    await viewer.getByRole('button', { name: 'Next photo' }).click();
    await expect(viewer.getByText('4 of 6', { exact: true })).toBeVisible();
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
    await enter(page);
    await page.getByText('Joyfully accepts').click();
    await page.getByRole('button', { name: 'Send my reply' }).click();
    await expect(page.getByRole('status').getByText('Thank you')).toBeVisible();
  });

  test('with motion on, the door opens and hands over once; Skip ends it early', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(`/invite/${TOKENS.enchanted}`, { waitUntil: 'networkidle' });
    await page.getByRole('button', ENTER).click();
    await page.getByRole('button', { name: 'Skip' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 2000 });
    await expect(page.getByRole('heading', { level: 1, name: 'Dinuka & Amaya' })).toBeVisible();
    // The page behind is unlocked again.
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    await page.goto(`/invite/${TOKENS.enchanted}`, { waitUntil: 'networkidle' });
    await page.getByRole('button', ENTER).click();
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 6000 });
    await expect(page.getByRole('heading', { level: 1, name: 'Dinuka & Amaya' })).toBeVisible();
  });
});
