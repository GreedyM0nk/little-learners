import { test, expect } from '@playwright/test';

test.describe('Little Learners E2E', () => {
  test('home screen renders both modules and navigates smoothly with no console errors', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Hi, Friend!' })).toBeVisible();
    await expect(page.getByRole('link', { name: /ABC Alphabet/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Talking Calculator/i })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('alphabet module supports explore, flashcard, audio controls, next/prev, and quiz game', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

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

    // Switch to Letter Recognition Game
    await page.getByTestId('mode-quiz').click();
    await expect(page.getByTestId('letter-quiz')).toBeVisible();
    await page.getByTestId('quiz-level-beginner').click();
    await expect(page.locator('[data-testid^="quiz-option-"]')).toHaveCount(2);

    await page.getByTestId('quiz-level-advanced').click();
    await expect(page.locator('[data-testid^="quiz-option-"]')).toHaveCount(4);

    // Wrong answer gives gentle encouragement, then correct answer celebrates
    await page.locator('[data-testid^="quiz-option-"][data-correct="false"]').first().click();
    await expect(page.getByTestId('quiz-feedback')).toContainText(/Good try/i);

    await page.locator('[data-testid^="quiz-option-"][data-correct="true"]').click();
    await expect(page.getByTestId('quiz-feedback')).toContainText(/Yay/i);
    await expect(page.getByTestId('quiz-score')).toContainText('1');

    await page.getByTestId('mode-grid').click();
    await expect(page.getByRole('listitem')).toHaveCount(26);
    expect(errors).toEqual([]);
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
    await expect(page.getByTestId('counting-objects')).toBeVisible();

    await page.getByTestId('calc-clear').click();
    await page.getByTestId('calc-num-2').click();
    await page.getByTestId('calc-sub').click();
    await page.getByTestId('calc-num-5').click();
    await page.getByTestId('calc-equals').click();
    await expect(page.getByTestId('calculator-feedback')).toBeVisible();

    // Switch to Visual Counting Mode
    await page.getByTestId('calc-clear').click();
    await page.getByTestId('calc-mode-visual').click();
    await page.getByTestId('quick-ex-2-add-3').click();
    await expect(page.getByTestId('visual-group-result')).toContainText('5 apples');
    await page.getByTestId('counting-object-ball').click();
    await expect(page.getByTestId('visual-group-result')).toContainText('5 balls');
  });

  test('parent settings persist across page reloads', async ({ page }) => {
    await page.goto('/settings');
    await page.getByTestId('theme-sky').click();
    await page.getByTestId('difficulty-explorer').click();
    await page.getByTestId('quiz-difficulty-advanced').click();
    await page.getByTestId('toggle-reduced-motion').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'sky');
    await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', 'true');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'sky');
    await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', 'true');
    await expect(page.getByTestId('difficulty-explorer')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('quiz-difficulty-advanced')).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  test('respects reduced-motion preference without crashing', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/alphabet');
    await page.getByTestId('letter-tile-c').click();
    await expect(page.getByTestId('flashcard-word')).toHaveText('Cat');
  });
});
