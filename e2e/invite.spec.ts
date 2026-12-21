import { expect, test } from '@playwright/test';
import { TOKENS, openInvite } from './support';

test.describe('envelope', () => {
  test('greets the guest by name and opens on tap', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.valid}`);
    await expect(page.getByRole('heading', { name: 'Mr. & Mrs. Nuwan Silva' })).toBeVisible();
    await page.getByRole('button', { name: 'Open your invitation' }).click();
    await expect(page.getByRole('heading', { level: 1, name: /Ruwanthi.*Kasun/s })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toBeVisible();
  });

  test('is keyboard operable', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.valid}`);
    await page.getByRole('button', { name: 'Open your invitation' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toBeVisible();
  });

  test.describe('with motion', () => {
    test.use({ reducedMotion: 'no-preference' });
    test('plays the opening sequence, then shows the invitation', async ({ page }) => {
      await page.goto(`/invite/${TOKENS.valid}`);
      await page.getByRole('button', { name: 'Open your invitation' }).click();
      await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toBeVisible({ timeout: 9_000 });
    });

    test('can be skipped part-way through', async ({ page }) => {
      await page.goto(`/invite/${TOKENS.valid}`);
      await page.getByRole('button', { name: 'Open your invitation' }).click();
      await page.getByRole('button', { name: 'Skip' }).click();
      await expect(page.getByRole('navigation', { name: 'Invitation actions' })).toBeVisible({ timeout: 2_500 });
      await expect(page.getByRole('dialog')).toHaveCount(0);
    });
  });
});

test.describe('invitation content', () => {
  test('renders the card, venue, timeline and contacts', async ({ page }) => {
    await openInvite(page, TOKENS.valid);
    const card = page.getByRole('region', { name: 'Your invitation' });
    await expect(card.getByText('Mr. & Mrs. Sunil Fernando')).toBeVisible();
    await expect(card.getByText('to celebrate the wedding of their daughter & son')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Get directions' })).toHaveAttribute('href', 'https://maps.app.goo.gl/example');
    await expect(page.getByText('Poruwa ceremony')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Call Sunil Fernando' })).toHaveAttribute('href', 'tel:0771234567');
    await expect(page.getByRole('link', { name: 'WhatsApp Sunil Fernando' })).toHaveAttribute('href', 'https://wa.me/94771234567');
  });

  test('homecoming flips the couple and the family wording', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.family}`);
    await expect(page.getByRole('heading', { name: 'The Silva Family' })).toBeVisible();
    await page.getByRole('button', { name: 'Open your invitation' }).click();
    await expect(page.getByRole('heading', { level: 1, name: /Kasun.*Ruwanthi/s })).toBeVisible();
    await expect(page.getByText('to celebrate the homecoming of their son & daughter')).toBeVisible();
    await expect(page.getByText('You’re attending')).toBeVisible();
    await expect(page.getByText('Table 7')).toBeVisible();
  });

  test('downloads the PDF card through the app, not the API', async ({ page }) => {
    await openInvite(page, TOKENS.valid);
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download invitation card (PDF)' }).click();
    expect((await download).suggestedFilename()).toMatch(/\.pdf$/);
  });

  test('shows the Spotify player and lets the guest hide it', async ({ page }) => {
    await openInvite(page, TOKENS.midnight);
    await expect(page.frameLocator('iframe[title="Our song on Spotify"]').locator('body')).toBeAttached();
    await page.getByRole('button', { name: 'Hide music player' }).click();
    await expect(page.locator('iframe[title="Our song on Spotify"]')).toHaveCount(0);
  });
});

test.describe('RSVP', () => {
  test('requires an answer', async ({ page }) => {
    await openInvite(page, TOKENS.valid);
    await page.getByRole('button', { name: 'RSVP', exact: true }).last().click();
    await page.getByRole('button', { name: 'Send response' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Please let us know if you can join us.' })).toBeVisible();
  });

  test('accepts with a headcount and reflects the answer on the page', async ({ page }, testInfo) => {
    // The mock persists answers, so each run gets its own pending guest.
    await openInvite(page, `fresh-${testInfo.project.name}-${Date.now()}`);
    await page.getByRole('button', { name: 'Respond now' }).click();
    await page.getByText('Joyfully accepts').click();
    await page.getByRole('button', { name: 'One more guest' }).click();
    await expect(page.locator('output#attendingCount')).toHaveText('2');
    await page.getByLabel('Dietary requirements').fill('Vegetarian');
    await page.getByRole('button', { name: 'Send response' }).click();

    await expect(page.getByRole('heading', { name: 'Thank you!' })).toBeVisible();
    await page.getByRole('button', { name: 'Back to the invitation' }).click();
    await expect(page.getByText('You’re attending')).toBeVisible();
    await expect(page.getByText('We’ve saved 2 seats for your party.')).toBeVisible();
  });

  test('is closed after the deadline', async ({ page }) => {
    await openInvite(page, TOKENS.closed);
    await expect(page.getByText('Responses closed')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Respond now' })).toHaveCount(0);
    await page.getByRole('button', { name: 'RSVP', exact: true }).last().click();
    await expect(page.getByRole('heading', { name: 'RSVPs are closed' })).toBeVisible();
  });
});

test.describe('unavailable states', () => {
  test('unknown token', async ({ page }) => {
    await page.goto('/invite/no-such-token-123');
    await expect(page.getByRole('heading', { name: 'We couldn’t find this invitation' })).toBeVisible();
  });

  test('expired invitation', async ({ page }) => {
    await page.goto(`/invite/${TOKENS.expired}`);
    await expect(page.getByRole('heading', { name: 'This invitation has closed' })).toBeVisible();
  });

  test('home page without a token', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'You’re invited' })).toBeVisible();
  });
});
