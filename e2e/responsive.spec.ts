import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { name: 'small-phone-320', width: 320, height: 568 },
  { name: 'iphone-se-375', width: 375, height: 667 },
  { name: 'phone-390', width: 390, height: 844 },
  { name: 'tablet-portrait-768', width: 768, height: 1024 },
  { name: 'tablet-landscape-1024', width: 1024, height: 768 },
  { name: 'laptop-1280', width: 1280, height: 720 },
  { name: 'desktop-1440', width: 1440, height: 900 },
];

test.describe('Responsive layout matrix', () => {
  for (const vp of VIEWPORTS) {
    test(`no horizontal overflow at ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of ['/', '/alphabet', '/calculator', '/settings']) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        expect(overflow, `Overflow detected on ${route} at ${vp.name}`).toBe(false);

        if (route === '/alphabet') {
          await page.getByTestId('letter-tile-a').click();
          await expect(page.getByTestId('flashcard-primary')).toHaveText('A');
          const cardOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth + 1
          );
          expect(cardOverflow, `Overflow detected on /alphabet card at ${vp.name}`).toBe(false);

          await page.getByTestId('mode-quiz').click();
          await expect(page.getByTestId('letter-quiz')).toBeVisible();
          const quizOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth + 1
          );
          expect(quizOverflow, `Overflow detected on /alphabet quiz at ${vp.name}`).toBe(false);
        }

        if (route === '/calculator') {
          await page.getByTestId('calc-mode-visual').click();
          await page.getByTestId('quick-ex-2-add-3').click();
          const visualOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth + 1
          );
          expect(visualOverflow, `Overflow detected on /calculator visual mode at ${vp.name}`).toBe(
            false
          );
        }
      }
    });
  }

  test('calculator operator bar fits inside laptop 1280x720 viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/calculator');
    const equalsBox = await page.getByTestId('calc-equals').boundingBox();
    expect(equalsBox).not.toBeNull();
    expect(equalsBox!.y + equalsBox!.height).toBeLessThanOrEqual(720);
  });
});
