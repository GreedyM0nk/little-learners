import { test, expect } from '@playwright/test';

test.describe('Little Learners E2E', () => {
  test('home screen renders both modules and navigates smoothly', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Hi, Friend!' })).toBeVisible();
    await expect(page.getByRole('link', { name: /ABC Alphabet/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Talking Calculator/i })).toBeVisible();
  });

  test('alphabet module supports grid, flashcard, audio controls, and next/prev', async ({ page }) => {
    await page.goto('/alphabet');
    await expect(page.getByRole('listitem')).toHaveCount(26);

    await page.getByTestId('letter-tile-a').click();
    await expect(page.getByTestId('flashcard-primary')).toHaveText('A');
    await expect(page.getByTestId('flashcard-secondary')).toHaveText('a');
    await expect(page.getByTestId('flashcard-word')).toHaveText('Apple');

    await page.getByTestId('btn-play-letter').click();
    await page.getByTestId('btn-play-word').click();
    await page.getByTestId('btn-play-phonic').click();

    await page.getByTestId('btn-next-letter').click();
    await expect(page.getByTestId('flashcard-primary')).toHaveText('B');
    await expect(page.getByTestId('flashcard-counter')).toHaveText('2 / 26');

    await page.getByTestId('btn-prev-letter').click();
    await expect(page.getByTestId('flashcard-primary')).toHaveText('A');

    await page.getByTestId('mode-grid').click();
    await expect(page.getByRole('listitem')).toHaveCount(26);
  });

  test('talking calculator computes additions and blocks negatives in toddler mode', async ({ page }) => {
    await page.goto('/calculator');
    await page.getByTestId('calc-num-3').click();
    await page.getByTestId('calc-add').click();
    await page.getByTestId('calc-num-4').click();
    await page.getByTestId('calc-equals').click();
    await expect(page.getByTestId('calculator-display')).toHaveText('3 + 4 = 7');
    await expect(page.getByTestId('counting-objects')).toBeVisible();

    await page.getByTestId('calc-clear').click();
    await page.getByTestId('calc-num-2').click();
    await page.getByTestId('calc-sub').click();
    await page.getByTestId('calc-num-5').click();
    await page.getByTestId('calc-equals').click();
    await expect(page.getByTestId('calculator-feedback')).toBeVisible();
  });

  test('parent settings persist across page reloads', async ({ page }) => {
    await page.goto('/settings');
    await page.getByTestId('theme-sky').click();
    await page.getByTestId('difficulty-explorer').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'sky');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'sky');
    await expect(page.getByTestId('difficulty-explorer')).toHaveAttribute('aria-pressed', 'true');
  });

  test('respects reduced-motion preference without crashing', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/alphabet');
    await page.getByTestId('letter-tile-c').click();
    await expect(page.getByTestId('flashcard-word')).toHaveText('Cat');
  });
});
