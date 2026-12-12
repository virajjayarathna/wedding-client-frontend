import { expect, type Page } from '@playwright/test';

export const TOKENS = {
  valid: 'valid-token-0001',
  family: 'family-token-0002',
  closed: 'closed-token-0003',
  expired: 'expired-token-0004',
  xss: 'xss-token-0005',
  midnight: 'midnight-token-0007',
  garden: 'garden-token-0008',
  gardenHome: 'garden-home-token-0009',
  adminPicked: 'admin-picked-token-0010',
  heirloom: 'heirloom-token-0011',
  pavilion: 'pavilion-token-0012',
  crimson: 'crimson-token-0013',
  lantern: 'lantern-token-0014',
  lanternMidnight: 'lantern-midnight-token-0015',
  lanternBare: 'lantern-bare-token-0016',
  snowglobe: 'snowglobe-token-0017',
  snowglobeMidnight: 'snowglobe-midnight-token-0018',
  snowglobeBare: 'snowglobe-bare-token-0019',
  enchanted: 'enchanted-token-0020',
  enchantedMidnight: 'enchanted-midnight-token-0021',
  enchantedBare: 'enchanted-bare-token-0022',
  silk: 'silk-token-0023',
  silkMidnight: 'silk-midnight-token-0024',
  silkBare: 'silk-bare-token-0025',
} as const;

/** Load an invite and tap through the envelope. */
export async function openInvite(page: Page, token: string) {
  await page.goto(`/invite/${token}`);
  await page.getByRole('button', { name: 'Open your invitation' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /&/ })).toBeVisible();
}
