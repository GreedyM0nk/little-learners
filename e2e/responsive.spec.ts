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

const ROUTES = [
  '/',
  '/learn',
  '/alphabet',
  '/numbers',
  '/calculator',
  '/colors',
  '/shapes',
  '/animals',
  '/fruits',
  '/vegetables',
  '/vehicles',
  '/objects',
  '/stories',
  '/settings',
  '/dashboard',
];

test.describe('Responsive layout matrix', () => {
  for (const vp of VIEWPORTS) {
    test(`no horizontal overflow or nav scrolling at ${vp.name} (${vp.width}x${vp.height})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of ROUTES) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        expect(overflow, `Overflow detected on ${route} at ${vp.name}`).toBe(false);

        const navOverflow = await page.evaluate(() => {
          const nav = document.querySelector('[data-testid="bottom-nav"]');
          return nav ? nav.scrollWidth > nav.clientWidth + 1 : false;
        });
        expect(navOverflow, `Bottom nav scrolling detected on ${route} at ${vp.name}`).toBe(false);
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
