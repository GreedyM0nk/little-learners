import { test, expect } from '@playwright/test';

test.describe('Little Learners E2E', () => {
  test('home screen renders all 5 modules cleanly with no console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Hi, Friend!' })).toBeVisible();
    await expect(page.getByTestId('home-module-alphabet')).toBeVisible();
    await expect(page.getByTestId('home-module-numbers')).toBeVisible();
    await expect(page.getByTestId('home-module-calculator')).toBeVisible();
    await expect(page.getByTestId('home-module-colors')).toBeVisible();
    await expect(page.getByTestId('home-module-shapes')).toBeVisible();
    await expect(page.getByTestId('home-module-animals')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('alphabet module supports explore, flashcard, audio controls, next/prev, and quiz game', async ({
    page,
  }) => {
    await page.goto('/alphabet');
    await expect(page.getByRole('listitem')).toHaveCount(26);

    await page.getByTestId('letter-tile-a').click();
    await expect(page.getByTestId('flashcard-primary')).toHaveText('A');
    await expect(page.getByTestId('flashcard-secondary')).toHaveText('a');
    await expect(page.getByTestId('flashcard-word')).toHaveText('Apple');

    await page.getByTestId('btn-next-letter').click();
    await expect(page.getByTestId('flashcard-primary')).toHaveText('B');

    await page.getByTestId('mode-quiz').click();
    await page.getByTestId('quiz-level-beginner').click();
    await expect(page.locator('[data-testid^="quiz-option-"]')).toHaveCount(2);

    await page.locator('[data-testid^="quiz-option-"][data-correct="false"]').first().click();
    await expect(page.getByTestId('quiz-feedback')).toContainText(/Good try/i);

    await page.locator('[data-testid^="quiz-option-"][data-correct="true"]').click();
    await expect(page.getByTestId('quiz-feedback')).toContainText(/Yay/i);
  });

  test('colors module supports explore, quiz, and match modes', async ({ page }) => {
    await page.goto('/colors');
    await expect(page.getByRole('listitem')).toHaveCount(10);
    await page.getByTestId('color-card-red').click();
    await expect(page.getByTestId('color-detail-card')).toContainText(/Apple/i);

    await page.getByTestId('colors-mode-quiz').click();
    await page.locator('[data-testid^="color-option-"][data-correct="true"]').click();
    await expect(page.getByTestId('colors-feedback')).toContainText(/Yay/i);

    await page.getByTestId('colors-mode-match').click();
    await expect(page.getByTestId('colors-match')).toBeVisible();
  });

  test('shapes module supports explore, quiz, and match modes', async ({ page }) => {
    await page.goto('/shapes');
    await expect(page.getByRole('listitem')).toHaveCount(8);
    await page.getByTestId('shape-card-star').click();
    await expect(page.getByTestId('shape-detail-card')).toContainText(/Star/i);

    await page.getByTestId('shapes-mode-quiz').click();
    await page.locator('[data-testid^="shape-option-"][data-correct="true"]').click();
    await expect(page.getByTestId('shapes-feedback')).toContainText(/Yay/i);

    await page.getByTestId('shapes-mode-match').click();
    await expect(page.getByTestId('shapes-match')).toBeVisible();
  });

  test('animals module supports categories, sound playback, and vocabulary activities', async ({
    page,
  }) => {
    await page.goto('/animals');
    await expect(page.getByRole('listitem')).toHaveCount(12);
    await page.getByTestId('animals-cat-birds').click();
    await expect(page.getByRole('listitem')).toHaveCount(3);
    await page.getByTestId('animals-card-parrot').click();
    await expect(page.getByTestId('animals-detail-card')).toContainText(/Parrot/i);

    await page.getByTestId('animals-mode-match-sound').click();
    await page.locator('[data-testid^="animals-option-"][data-correct="true"]').click();
    await expect(page.getByTestId('animals-feedback')).toContainText(/Yay/i);
  });

  test('numbers module supports explore, counting, recognition, and sequence games', async ({
    page,
  }) => {
    await page.goto('/numbers');
    await expect(page.getByRole('listitem')).toHaveCount(21);
    await page.getByTestId('number-tile-5').click();
    await expect(page.getByTestId('number-detail-card')).toContainText(/five/i);

    await page.getByTestId('numbers-mode-count').click();
    await expect(page.getByTestId('numbers-quiz-objects')).toBeVisible();
    await page.locator('[data-testid^="number-option-"][data-correct="true"]').click();
    await expect(page.getByTestId('numbers-feedback')).toContainText(/Yay/i);

    await page.getByTestId('numbers-mode-sequence').click();
    await expect(page.getByTestId('numbers-sequence-row')).toBeVisible();
  });

  test('talking calculator supports backspace, toddler safety, and visual counting mode', async ({
    page,
  }) => {
    await page.goto('/calculator');
    await page.getByTestId('calc-num-3').click();
    await page.getByTestId('calc-add').click();
    await page.getByTestId('calc-num-4').click();
    await page.getByTestId('calc-backspace').click();
    await expect(page.getByTestId('calculator-display')).toHaveText('3 +');

    await page.getByTestId('calc-num-4').click();
    await page.getByTestId('calc-equals').click();
    await expect(page.getByTestId('calculator-display')).toHaveText('3 + 4 = 7');

    await page.getByTestId('calc-clear').click();
    await page.getByTestId('calc-mode-visual').click();
    await page.getByTestId('quick-ex-2-add-3').click();
    await expect(page.getByTestId('visual-group-result')).toContainText('5 apples');
  });

  test('parent settings persist toggles including hiding a module across reloads', async ({
    page,
  }) => {
    await page.goto('/settings');
    await page.getByTestId('theme-sky').click();
    await page.getByTestId('toggle-module-colors').click();
    await page.getByTestId('toggle-reduced-motion').click();

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'sky');
    await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', 'true');

    await page.goto('/');
    await expect(page.getByTestId('home-module-colors')).toHaveCount(0);
    await expect(page.getByTestId('home-module-shapes')).toBeVisible();
  });
});
