import { test, expect, type Page } from '@playwright/test';

async function unlockParentGate(page: Page) {
  await expect(page.getByTestId('parent-gate')).toBeVisible();
  const prompt = (await page.getByTestId('parent-gate-question').textContent()) ?? '';
  const match = prompt.match(/(\d+)\s*\+\s*(\d+)/);
  expect(match).not.toBeNull();
  const answer = Number(match![1]) + Number(match![2]);
  await page.getByTestId('parent-gate-input').fill(String(answer));
  await page.getByTestId('parent-gate-submit').click();
}

test.describe('Phase 5 Multilingual E2E (English, Bengali, Hindi)', () => {
  test('switches between English, Bengali, and Hindi, persists across reload, and renders authentic scripts & numerals', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByTestId('home-language-selector')).toBeVisible();

    // Switch to Bengali (বাংলা)
    await page.getByTestId('lang-btn-bn').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'bn');
    await expect(page.getByRole('heading', { name: 'কল্পিকায় স্বাগতম!' })).toBeVisible();

    // Persistence across reload
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'bn');
    await expect(page.getByRole('heading', { name: 'কল্পিকায় স্বাগতম!' })).toBeVisible();

    // Bengali Alphabet with vowel/consonant group filter
    await page.goto('/alphabet');
    await expect(page.getByTestId('alphabet-group-filters')).toBeVisible();
    await expect(page.getByRole('listitem')).toHaveCount(50);
    await page.getByTestId('alphabet-group-vowel').click();
    await expect(page.getByRole('listitem')).toHaveCount(11);
    await page.getByTestId('letter-tile-bn-v-02').click();
    await expect(page.getByTestId('flashcard-primary')).toHaveText('আ');
    await expect(page.getByTestId('flashcard-word')).toHaveText('আম');

    // Bengali Calculator with localized numerals & identical arithmetic
    await page.goto('/calculator');
    await page.getByTestId('calc-num-2').click();
    await page.getByTestId('calc-add').click();
    await page.getByTestId('calc-num-3').click();
    await page.getByTestId('calc-equals').click();
    await expect(page.getByTestId('calculator-display')).toHaveText('২ + ৩ = ৫');

    // Bengali Story with localized page counter
    await page.goto('/stories');
    await page.getByTestId('story-card-sunny-garden').click();
    await expect(page.getByTestId('story-page-counter')).toHaveText('পৃষ্ঠা ১ / ৪');

    // Switch to Hindi (हिन्दी)
    await page.goto('/');
    await page.getByTestId('lang-btn-hi').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
    await expect(page.getByRole('heading', { name: 'कल्पिका में स्वागत है!' })).toBeVisible();

    // Hindi Alphabet with vowel/consonant group filter
    await page.goto('/alphabet');
    await expect(page.getByRole('listitem')).toHaveCount(46);
    await page.getByTestId('alphabet-group-vowel').click();
    await expect(page.getByRole('listitem')).toHaveCount(13);
    await page.getByTestId('letter-tile-hi-v-02').click();
    await expect(page.getByTestId('flashcard-primary')).toHaveText('आ');
    await expect(page.getByTestId('flashcard-word')).toHaveText('आम');

    // Hindi Calculator with Devanagari numerals
    await page.goto('/calculator');
    await page.getByTestId('calc-num-4').click();
    await page.getByTestId('calc-add').click();
    await page.getByTestId('calc-num-5').click();
    await page.getByTestId('calc-equals').click();
    await expect(page.getByTestId('calculator-display')).toHaveText('४ + ५ = ९');

    // Hindi Vocabulary & Numbers
    await page.goto('/fruits');
    await expect(page.getByTestId('fruits-card-mango')).toContainText('आम');
    await page.goto('/numbers');
    await expect(page.getByTestId('number-tile-10')).toContainText('१०');

    // Parent Dashboard shows per-language progress breakdown preserving all languages
    await page.goto('/dashboard');
    await unlockParentGate(page);
    await expect(page.getByTestId('dash-lang-bn')).toContainText('বাংলা');
    await expect(page.getByTestId('dash-lang-hi')).toContainText('हिन्दी');
    await expect(page.getByTestId('dash-lang-bn')).toContainText('अक्षर: 1');
    await expect(page.getByTestId('dash-lang-hi')).toContainText('अक्षर: 1');

    // Check zero horizontal overflow in Hindi at 320px
    await page.setViewportSize({ width: 320, height: 568 });
    for (const route of ['/', '/learn', '/alphabet', '/calculator', '/stories']) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `Overflow on ${route} in Hindi at 320px`).toBe(false);
    }

    expect(errors).toEqual([]);
  });

  test('supports offline language switching across English, Bengali, and Hindi after PWA install', async ({
    page,
    context,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    const hasController = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
    expect(hasController).toBe(true);

    // Go offline and switch across all 3 languages (lazy chunks & fonts precached!)
    await context.setOffline(true);
    await page.goto('/');
    await page.getByTestId('lang-btn-bn').click();
    await expect(page.getByRole('heading', { name: 'কল্পিকায় স্বাগতম!' })).toBeVisible();
    await page.goto('/alphabet');
    await expect(page.getByRole('listitem')).toHaveCount(50);

    await page.goto('/');
    await page.getByTestId('lang-btn-hi').click();
    await expect(page.getByRole('heading', { name: 'कल्पिका में स्वागत है!' })).toBeVisible();
    await page.goto('/alphabet');
    await expect(page.getByRole('listitem')).toHaveCount(46);

    await page.goto('/');
    await page.getByTestId('lang-btn-en').click();
    await expect(page.getByRole('heading', { name: 'Welcome to Kalpika!' })).toBeVisible();

    await context.setOffline(false);
    expect(errors).toEqual([]);
  });
});
