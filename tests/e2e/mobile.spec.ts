import { expect, test } from '@playwright/test';

test('an episode is a real audiovisual file and resumes after reload', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'Watch the pilot' }).click();
  const video = page.locator('video');
  await expect(page.getByRole('button', { name: 'Play episode', exact: true })).toBeEnabled();
  await expect.poll(async () => video.evaluate((node) => (node as HTMLVideoElement).videoWidth)).toBe(720);
  await expect.poll(async () => video.evaluate((node) => (node as HTMLVideoElement).videoHeight)).toBe(1280);
  await video.evaluate((node) => { (node as HTMLVideoElement).currentTime = 20; });
  await page.getByRole('button', { name: 'Play episode', exact: true }).click();
  await expect.poll(async () => Number(await page.getByRole('progressbar', { name: 'Episode progress' }).getAttribute('aria-valuenow'))).toBeGreaterThanOrEqual(20);
  await page.getByRole('button', { name: 'Pause episode', exact: true }).click();
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('microdrama.library.v1') ?? '{}').progress?.['tomorrow-1']?.positionMs ?? 0)).toBeGreaterThanOrEqual(20000);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Play episode', exact: true })).toBeEnabled();
  await expect.poll(async () => video.evaluate((node) => (node as HTMLVideoElement).currentTime)).toBeGreaterThanOrEqual(20);
  await expect(page.getByRole('button', { name: 'Next scene', exact: true })).toHaveCount(0);
  await expect(page.getByTestId('scene-caption')).toHaveCount(0);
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
  await page.getByRole('button', { name: 'Play episode', exact: true }).click();
  await expect.poll(async () => Number(await page.getByRole('progressbar', { name: 'Episode progress' }).getAttribute('aria-valuenow'))).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Pause episode', exact: true }).click();
  const position = await page.getByRole('progressbar', { name: 'Episode progress' }).getAttribute('aria-valuenow');
  await page.waitForTimeout(1200);
  await expect(page.getByRole('progressbar', { name: 'Episode progress' })).toHaveAttribute('aria-valuenow', position!);
});

test('unreleased direct links never reveal a playable episode or a fake checkout', async ({ page }) => {
  await page.goto('/watch/tomorrow-4');
  await expect(page.getByText('The next chapter is on its way', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Play episode', exact: true })).toHaveCount(0);
  await page.goto('/membership');
  await expect(page.getByText('Memberships are not available yet.', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /subscribe|buy|pay now/i })).toHaveCount(0);
});

test('finishing the free videos does not start a premium episode', async ({ page }) => {
  await page.goto('/watch/tomorrow-3');
  await page.getByRole('button', { name: 'Play episode', exact: true }).click();
  await page.locator('video').evaluate((node) => { const video = node as HTMLVideoElement; video.currentTime = video.duration - 0.4; });
  await expect(page.getByRole('button', { name: 'About upcoming episodes', exact: true })).toBeVisible();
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
  await page.getByRole('button', { name: 'Play episode', exact: true }).click();
  await page.locator('video').evaluate((node) => { (node as HTMLVideoElement).currentTime = 20; });
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('microdrama.library.v1') ?? '{}').progress?.['tomorrow-1']?.positionMs ?? 0)).toBeGreaterThanOrEqual(20000);
  await page.goto('/profile');
  await page.getByRole('button', { name: 'Clear watch history', exact: true }).click();
  await page.getByRole('button', { name: 'Clear history', exact: true }).click();
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('microdrama.library.v1') ?? '{}').progress)).toEqual({});
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('microdrama.library.v1') ?? '{}').savedIds)).toEqual(['tomorrow-has-my-voice']);
});

test('all three released episodes load video and the next-episode button opens the next video', async ({ page }) => {
  for (const id of ['tomorrow-1', 'tomorrow-2', 'tomorrow-3']) {
    await page.goto(`/watch/${id}`);
    await expect(page.getByRole('button', { name: 'Play episode', exact: true })).toBeEnabled();
    const media = await page.locator('video').evaluate((node) => {
      const video = node as HTMLVideoElement;
      return { duration: video.duration, width: video.videoWidth, height: video.videoHeight };
    });
    expect(media.duration).toBeGreaterThan(90);
    expect(media.width).toBe(720); expect(media.height).toBe(1280);
  }
  await page.goto('/watch/tomorrow-1');
  await page.getByRole('button', { name: 'Play episode', exact: true }).click();
  await page.locator('video').evaluate((node) => { const video = node as HTMLVideoElement; video.currentTime = video.duration - 0.4; });
  await page.getByRole('button', { name: 'Next: The Spare Key', exact: true }).click();
  await expect(page.getByText('The Spare Key', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Play episode', exact: true })).toBeEnabled();
});
