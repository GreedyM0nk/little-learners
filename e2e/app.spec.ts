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

test.describe('Little Learners E2E (Phase 4 Release Audit)', () => {
  test('home screen shows 4-item toddler nav, primary Learn/Stories cards, and Learn hub renders all 10 modules', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Welcome to Kalpika!' })).toBeVisible();
    await expect(page.getByTestId('home-card-learn')).toBeVisible();
    await expect(page.getByTestId('home-card-stories')).toBeVisible();

    for (const navId of ['home', 'learn', 'stories', 'parent']) {
      await expect(page.getByTestId(`nav-${navId}`)).toBeVisible();
    }

    await page.getByTestId('home-card-learn').click();
    await expect(page.getByTestId('learn-hub')).toBeVisible();
    for (const id of [
      'alphabet',
      'numbers',
      'calculator',
      'colors',
      'shapes',
      'animals',
      'fruits',
      'vegetables',
      'vehicles',
      'objects',
    ]) {
      await expect(page.getByTestId(`learn-module-${id}`)).toBeVisible();
    }
    expect(errors).toEqual([]);
  });

  test('all 12 animal WAV audio assets are served cleanly', async ({ request }) => {
    const animals = [
      'dog',
      'cat',
      'cow',
      'goat',
      'horse',
      'lion',
      'elephant',
      'tiger',
      'monkey',
      'duck',
      'parrot',
      'owl',
    ];
    for (const id of animals) {
      const res = await request.get(`/assets/audio/animals/${id}.wav`);
      expect(res.status(), `Expected 200 for ${id}.wav`).toBe(200);
      expect(res.headers()['content-type'] ?? '').toContain('audio');
    }
  });

  test('vocabulary modules (fruits, vegetables, vehicles, objects) work smoothly', async ({
    page,
  }) => {
    for (const { route, id, count } of [
      { route: '/fruits', id: 'fruits', count: 8 },
      { route: '/vegetables', id: 'vegetables', count: 8 },
      { route: '/vehicles', id: 'vehicles', count: 8 },
      { route: '/objects', id: 'objects', count: 8 },
    ]) {
      await page.goto(route);
      await expect(page.getByRole('listitem')).toHaveCount(count);
      await page.getByTestId(`${id}-mode-quiz`).click();
      await page.locator(`[data-testid^="${id}-option-"][data-correct="true"]`).click();
      await expect(page.getByTestId(`${id}-feedback`)).toContainText(/Yay/i);
    }
  });

  test('animals module gates unverified match-sound quiz and supports preview, categories, and quiz', async ({
    page,
  }) => {
    await page.goto('/animals');
    await expect(page.getByRole('listitem')).toHaveCount(12);
    await expect(page.getByTestId('animals-mode-match-sound')).toHaveCount(0);
    await expect(page.getByTestId('animals-sound-preview-note')).toBeVisible();

    await page.getByTestId('animals-cat-birds').click();
    await expect(page.getByRole('listitem')).toHaveCount(3);
    await page.getByTestId('animals-card-parrot').click();
    await page.getByTestId('animals-btn-hear-sound').click();
    await expect(page.getByTestId('animals-detail-card')).toContainText(/Parrot/i);

    await page.getByTestId('animals-mode-quiz').click();
    await page.locator('[data-testid^="animals-option-"][data-correct="true"]').click();
    await expect(page.getByTestId('animals-feedback')).toContainText(/Yay/i);
  });

  test('interactive story reader completes a story and persists IndexedDB sessions, vocab, and score across reload', async ({
    page,
  }) => {
    await page.goto('/animals');
    await page.getByTestId('animals-mode-quiz').click();
    await page.locator('[data-testid^="animals-option-"][data-correct="true"]').click();
    await expect(page.getByTestId('animals-feedback')).toContainText(/Yay/i);

    await page.goto('/stories');
    await expect(page.getByRole('listitem')).toHaveCount(3);
    await page.getByTestId('story-card-sunny-garden').click();
    await expect(page.getByTestId('story-page-counter')).toHaveText('Page 1 of 4');

    await page.getByTestId('story-vocab-duck').click();
    await page.getByTestId('story-btn-next').click();
    await page.getByTestId('story-btn-next').click();
    await page.getByTestId('story-btn-next').click();
    await page.getByTestId('story-btn-next').click();
    await expect(page.getByTestId('story-complete-card')).toBeVisible();

    // Reload and verify IndexedDB persistence via Parent Dashboard
    await page.goto('/dashboard');
    await unlockParentGate(page);
    await expect(page.getByTestId('parent-dashboard')).toBeVisible();
    await expect(page.getByTestId('dash-stories')).toHaveText('1');
    await expect(page.getByTestId('dash-module-animals')).toContainText('Sessions: 1');
    await expect(page.getByTestId('dash-module-animals')).toContainText('Best score: 1');
  });

  test('alphabet, calculator, gated settings, double-confirm reset, and Lock flow work', async ({
    page,
  }) => {
    await page.goto('/alphabet');
    await page.getByTestId('letter-tile-a').click();
    await expect(page.getByTestId('flashcard-word')).toHaveText('Apple');
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('flashcard-primary')).toHaveText('B');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('listitem')).toHaveCount(26);

    await page.goto('/calculator');
    await page.getByTestId('calc-num-2').click();
    await page.getByTestId('calc-add').click();
    await page.getByTestId('calc-num-3').click();
    await page.getByTestId('calc-equals').click();
    await expect(page.getByTestId('calculator-display')).toHaveText('2 + 3 = 5');

    // Settings is now protected behind ParentGate
    await page.goto('/settings');
    await unlockParentGate(page);
    await page.getByTestId('theme-sky').click();
    await page.getByTestId('toggle-module-colors').click();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'sky');
    // Reload re-locks parent section
    await expect(page.getByTestId('parent-gate')).toBeVisible();

    await page.goto('/learn');
    await expect(page.getByTestId('learn-module-colors')).toHaveCount(0);

    // Unlock settings and verify double-confirm reset
    await page.goto('/settings');
    await unlockParentGate(page);
    await page.getByTestId('reset-settings').click();
    await expect(page.getByTestId('reset-settings')).toContainText(/Tap Again/i);
    await page.getByTestId('reset-settings').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'sunny');
  });

  test('supports PWA manifest, service worker registration, and real offline reload across all routes', async ({
    page,
    context,
    request,
  }) => {
    const manifest = await request.get('/manifest.webmanifest');
    expect(manifest.status()).toBe(200);
    const sw = await request.get('/sw.js');
    expect(sw.status()).toBe(200);

    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    // Online visit installs & activates service worker
    await page.goto('/');
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      if (!reg.active) {
        await new Promise<void>((resolve) => {
          const worker = reg.installing ?? reg.waiting;
          if (!worker) return resolve();
          worker.addEventListener('statechange', () => {
            if (worker.state === 'activated') resolve();
          });
        });
      }
    });
    // Reload so the activated SW takes control of this client
    await page.reload();
    const hasController = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
    expect(hasController, 'Service worker must control client before going offline').toBe(true);

    // Disconnect network completely
    await context.setOffline(true);

    const allRoutes = [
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

    for (const route of allRoutes) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await expect(page.getByTestId('bottom-nav')).toBeVisible();

      // Confirm every visible img loaded from precache
      const brokenImgs = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('img'))
          .filter((img) => img.offsetParent !== null)
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.getAttribute('src'));
      });
      expect(brokenImgs, `Broken offline images on ${route}`).toEqual([]);
    }

    // Play animal audio & test word narration offline
    await page.goto('/animals');
    const dogAudioStatus = await page.evaluate(async () => {
      const res = await fetch('/assets/audio/animals/dog.wav');
      return { status: res.status, bytes: (await res.arrayBuffer()).byteLength };
    });
    expect(dogAudioStatus.status).toBe(200);
    expect(dogAudioStatus.bytes).toBeGreaterThan(1000);
    await page.getByTestId('animals-card-dog').click();
    await page.getByTestId('animals-btn-say-name').click();
    await page.getByTestId('animals-btn-hear-sound').click();

    // Test story narration offline
    await page.goto('/stories');
    await page.getByTestId('story-card-sunny-garden').click();
    await page.getByTestId('story-vocab-duck').click();
    await page.getByTestId('story-btn-read-aloud').click();

    await context.setOffline(false);
    expect(errors).toEqual([]);
  });
});
