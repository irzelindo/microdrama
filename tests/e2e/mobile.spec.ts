import { expect, test } from '@playwright/test';

test('open a pilot, move between scenes and persist playback across reload', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'Watch the pilot' }).click();
  await expect(page.getByText('The warning', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Next scene', exact: true }).click();
  await expect(page.getByText('An impossible voice', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Previous scene', exact: true }).click();
  await expect(page.getByText('The warning', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Next scene', exact: true }).click();
  await expect.poll(async () => page.evaluate(() => localStorage.getItem('microdrama.library.v1'))).toContain('14000');
  await page.reload();
  await expect(page.getByText('An impossible voice', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Hide captions', exact: true }).click();
  await expect(page.getByTestId('scene-caption')).toHaveCount(0);
  await page.getByRole('button', { name: 'Show captions', exact: true }).click();
  await expect(page.getByTestId('scene-caption')).toBeVisible();
  expect(errors).toEqual([]);
});

test('bookmarks survive reload and can be removed from series details', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Save featured story', exact: true }).click();
  await expect.poll(async () => page.evaluate(() => localStorage.getItem('microdrama.library.v1'))).toContain('tomorrow-has-my-voice');
  await page.goto('/library');
  await expect(page.getByRole('button', { name: 'Open Tomorrow Has My Voice', exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Open Tomorrow Has My Voice', exact: true }).click();
  await page.getByRole('button', { name: 'Remove from library', exact: true }).click();
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('microdrama.library.v1') ?? '{}').savedIds)).toEqual([]);
});

test('search filters stories, presents an empty state and resets filters', async ({ page }) => {
  await page.goto('/search');
  await page.getByRole('textbox', { name: 'Search stories' }).fill('letters');
  await expect(page.getByRole('button', { name: 'Open Letters Never Sent', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Mystery', exact: true }).click();
  await expect(page.getByText('A different kind of mystery', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Show all stories', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Open The Thirteenth Floor', exact: true })).toBeVisible();
});

test('play advances the timeline and pause freezes it', async ({ page }) => {
  await page.goto('/watch/tomorrow-1');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect.poll(async () => Number(await page.getByRole('progressbar', { name: 'Episode progress' }).getAttribute('aria-valuenow'))).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  const position = await page.getByRole('progressbar', { name: 'Episode progress' }).getAttribute('aria-valuenow');
  await page.waitForTimeout(1200);
  await expect(page.getByRole('progressbar', { name: 'Episode progress' })).toHaveAttribute('aria-valuenow', position!);
});

test('unreleased direct links never reveal a playable episode or a fake checkout', async ({ page }) => {
  await page.goto('/watch/tomorrow-4');
  await expect(page.getByText('The next chapter is on its way', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toHaveCount(0);
  await page.goto('/membership');
  await expect(page.getByText('Memberships are not available yet.', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /subscribe|buy|pay now/i })).toHaveCount(0);
});

test('finishing the free season does not automatically start a premium chapter', async ({ page }) => {
  await page.goto('/watch/tomorrow-3');
  for (let index = 0; index < 7; index++) await page.getByRole('button', { name: 'Next scene', exact: true }).click();
  await expect(page.getByRole('button', { name: 'About upcoming chapters', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Next:/ })).toHaveCount(0);
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('microdrama.library.v1') ?? '{}').progress?.['tomorrow-3']?.completed)).toBe(true);
});

test('malformed saved data recovers and the missing-content screen is usable', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('microdrama.library.v1', '{broken'));
  await page.reload();
  await expect(page.getByRole('button', { name: 'Watch the pilot', exact: true })).toBeVisible();
  await expect(page.getByText('Your saved stories could not be loaded. You can still explore.', { exact: true })).toBeVisible();
  await page.goto('/watch/not-a-chapter');
  await expect(page.getByText('Chapter not found', { exact: true })).toBeVisible();
});

test('clearing watch history keeps saved stories', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Save featured story', exact: true }).click();
  await page.getByRole('button', { name: 'Watch the pilot', exact: true }).click();
  await page.getByRole('button', { name: 'Next scene', exact: true }).click();
  await expect.poll(async () => page.evaluate(() => localStorage.getItem('microdrama.library.v1'))).toContain('14000');
  await page.goto('/profile');
  await page.getByRole('button', { name: 'Clear watch history', exact: true }).click();
  await page.getByRole('button', { name: 'Clear history', exact: true }).click();
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('microdrama.library.v1') ?? '{}').progress)).toEqual({});
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('microdrama.library.v1') ?? '{}').savedIds)).toEqual(['tomorrow-has-my-voice']);
});
