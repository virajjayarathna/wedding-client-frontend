import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { TOKENS, openInvite } from './support';

/** WCAG 2.1 AA, serious + critical only (moderate/minor are reviewed by hand). */
async function seriousViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    // Third-party embed we don't control.
    .exclude('iframe[title="Our song on Spotify"]')
    .analyze();
  return results.violations
    .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
    .map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`);
}

/** Reveal-on-scroll content starts transparent; scroll it all in before auditing contrast. */
async function revealAll(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, 0);
  });
}

for (const [label, token] of [
  ['classic gold (light)', TOKENS.valid],
  ['emerald homecoming', TOKENS.family],
  ['midnight (dark)', TOKENS.midnight],
] as const) {
  test(`envelope screen has no serious violations — ${label}`, async ({ page }) => {
    await page.goto(`/invite/${token}`);
    await expect(page.getByRole('button', { name: 'Open your invitation' })).toBeVisible();
    expect(await seriousViolations(page)).toEqual([]);
  });

  test(`opened invitation has no serious violations — ${label}`, async ({ page }) => {
    await openInvite(page, token);
    await revealAll(page);
    expect(await seriousViolations(page)).toEqual([]);
  });
}

test('RSVP sheet has no serious violations', async ({ page }) => {
  await openInvite(page, TOKENS.valid);
  await page.getByRole('button', { name: 'RSVP', exact: true }).last().click();
  await page.getByText('Joyfully accepts').click();
  await expect(page.getByLabel('Dietary requirements')).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
});

test('unavailable screen has no serious violations', async ({ page }) => {
  await page.goto(`/invite/${TOKENS.expired}`);
  expect(await seriousViolations(page)).toEqual([]);
});

for (const [label, token] of [
  ['classic gold', TOKENS.lantern],
  ['midnight homecoming, non-Latin names', TOKENS.lanternMidnight],
  ['emerald, optional fields empty', TOKENS.lanternBare],
] as const) {
  test(`lantern template has no serious violations — ${label}`, async ({ page }) => {
    await page.goto(`/invite/${token}`, { waitUntil: 'networkidle' });
    const lantern = page.getByRole('button', { name: 'Light the lantern' });
    await expect(lantern).toBeVisible();
    expect(await seriousViolations(page)).toEqual([]);
    await lantern.click();
    await expect(page.getByRole('heading', { level: 1, name: /&/ })).toBeVisible();
    await revealAll(page);
    expect(await seriousViolations(page)).toEqual([]);
  });
}

for (const [label, token] of [
  ['classic gold', TOKENS.snowglobe],
  ['midnight homecoming, non-Latin names', TOKENS.snowglobeMidnight],
  ['emerald, optional fields empty', TOKENS.snowglobeBare],
] as const) {
  test(`snow globe template has no serious violations — ${label}`, async ({ page }) => {
    await page.goto(`/invite/${token}`, { waitUntil: 'networkidle' });
    const globe = page.getByRole('button', { name: 'Shake the snow globe' });
    await expect(globe).toBeVisible();
    expect(await seriousViolations(page)).toEqual([]);
    await globe.click();
    await expect(page.getByRole('heading', { level: 1, name: /&/ })).toBeVisible();
    await revealAll(page);
    expect(await seriousViolations(page)).toEqual([]);
  });
}

for (const [label, token] of [
  ['homecoming, full data', TOKENS.enchanted],
  ['wedding, non-Latin names', TOKENS.enchantedMidnight],
  ['optional fields empty', TOKENS.enchantedBare],
] as const) {
  test(`enchanted door template has no serious violations — ${label}`, async ({ page }) => {
    await page.goto(`/invite/${token}`, { waitUntil: 'networkidle' });
    const door = page.getByRole('button', { name: 'Tap to enter' });
    await expect(door).toBeVisible();
    expect(await seriousViolations(page)).toEqual([]);
    await door.click();
    await expect(page.getByRole('heading', { level: 1, name: /&/ })).toBeVisible();
    await revealAll(page);
    expect(await seriousViolations(page)).toEqual([]);
  });
}

for (const [label, token] of [
  ['wedding, full data', TOKENS.silk],
  ['homecoming, non-Latin names', TOKENS.silkMidnight],
  ['optional fields empty', TOKENS.silkBare],
] as const) {
  test(`sage & silk template has no serious violations — ${label}`, async ({ page }) => {
    await page.goto(`/invite/${token}`, { waitUntil: 'networkidle' });
    const seal = page.getByRole('button', { name: 'Tap the seal to open' });
    await expect(seal).toBeVisible();
    expect(await seriousViolations(page)).toEqual([]);
    await seal.click();
    await expect(page.getByRole('heading', { level: 1, name: / and / })).toBeVisible();
    await revealAll(page);
    expect(await seriousViolations(page)).toEqual([]);
  });
}

for (const [label, token] of [
  ['sage wedding', TOKENS.garden],
  ['blush-rose homecoming, non-Latin names', TOKENS.gardenHome],
] as const) {
  test(`garden welcome screen has no serious violations — ${label}`, async ({ page }) => {
    await page.goto(`/invite/${token}`);
    await expect(page.getByRole('button', { name: 'Open invitation' })).toBeVisible();
    // Let the panel's entrance fade finish so contrast is measured at rest.
    await page.waitForTimeout(800);
    expect(await seriousViolations(page)).toEqual([]);
  });
}
