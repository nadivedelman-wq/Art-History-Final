import { expect, test } from '@playwright/test';

test('navigation works and no page has console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  for (const [path, heading] of [['/', 'Study Dashboard'], ['/vocabulary', 'Vocabulary'], ['/iconography', 'Iconography Lab'], ['/mock-final', 'Mock Final'], ['/settings', 'Settings & Data'], ['/audit', 'Content Audit']]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('progress persists across a reload', async ({ page }) => {
  await page.goto('/quiz');
  await page.getByRole('button', { name: 'Start quiz' }).click();
  await page.getByRole('radio').first().click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await page.goto('/');
  await page.reload();
  await expect(page.getByText(/accuracy, last 7 days \(1 answers\)/)).toBeVisible();
});

test.describe('mobile layout', () => {
  test.skip(({ isMobile }) => !isMobile, 'mobile only');
  test('menu opens and closes; page does not scroll sideways', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav).toBeHidden();
    await page.getByRole('button', { name: /Menu/ }).click();
    await expect(nav).toBeVisible();
    await nav.getByRole('link', { name: 'Flashcards' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Flashcards' })).toBeVisible();
    await expect(nav).toBeHidden();
    for (const path of ['/', '/library', '/vocabulary?tab=compare', '/quiz']) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, path).toBeLessThanOrEqual(1);
    }
  });
});

test.describe('keyboard', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only');
  test('skip link and keyboard-only quiz', async ({ page }) => {
    await page.goto('/quiz');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
    await page.getByRole('button', { name: 'Start quiz' }).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('2');
    await expect(page.getByRole('radio').nth(1)).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('button', { name: 'Check answer' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: /Next question/ })).toBeFocused();
  });

  test('flashcards flip with Space and rate with number keys', async ({ page }) => {
    await page.goto('/flashcards');
    await page.getByRole('button', { name: /Start \d+ cards/ }).click();
    await expect(page.getByText('Card 1 of')).toBeVisible();
    await page.locator('body').press('Space');
    await expect(page.getByRole('button', { name: /Knew it/ })).toBeVisible();
    await page.keyboard.press('3');
    await expect(page.getByText('Card 2 of')).toBeVisible();
  });

  test('image viewer opens, zooms and closes with Escape', async ({ page }) => {
    await page.goto('/library/stonehenge');
    const zoom = page.getByRole('button', { name: /Open image full screen/ });
    test.skip(!(await zoom.count()), 'image not downloaded in this checkout');
    await zoom.click();
    await expect(page.getByRole('dialog', { name: 'Image viewer' })).toBeVisible();
    await page.keyboard.press('+');
    await expect(page.getByText('150%')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(zoom).toBeFocused();
  });
});
