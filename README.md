# Little Learners

A playful, modular, offline-ready, ad-free educational web application for toddlers aged 2–5. Version 1 includes:

- **ABC Alphabet**: All 26 English letters (`A–Z`) with custom local SVG illustrations, grid & flashcard modes, uppercase/lowercase toggle, next/previous navigation, keyboard arrow support, and separate buttons for **Letter**, **Word**, **Phonic Sound**, and **Hear All**.
- **Talking Calculator**: Big colorful buttons (`0–10`), `+`, `−`, `=`, `C`, spoken numbers/operators/results, visual counting objects, and **Toddler-safe mode** that prevents negative results.
- **Parent Settings**: Master volume, spoken voice & sound effect toggles, difficulty (`Toddler` / `Explorer`), counting objects toggle, both-cases toggle, language selector, color themes (`Sunny`, `Sky`, `Meadow`), reset defaults, and offline readiness status.

> **Privacy First**: Zero backend, zero login, zero ads, zero tracking, zero runtime AI or external font/API requests. All preferences stay locally on the device.

---

## Tech Stack

- React 19 + TypeScript (strict)
- Vite 6 + Tailwind CSS v4
- React Router v7
- `i18next` + `react-i18next`
- Framer Motion (`<MotionConfig reducedMotion="user">`)
- Howler.js + Web Audio API fallback + offline Web Speech API fallback
- `vite-plugin-pwa` (Workbox offline caching)
- Vitest + React Testing Library + Playwright

---

## Running Locally

```bash
npm install
npm run dev
```

Build and preview the production PWA bundle:

```bash
npm run build
npm run preview
```

Type check, unit tests, and asset verification:

```bash
npm run verify:assets
npm run typecheck
npm test
```

Playwright end-to-end tests (install browser binaries once if needed):

```bash
npx playwright install chromium
npm run test:e2e
```

---

## How to Add a New Learning Module

1. Create a folder under `src/modules/<your-module>/`, for example `src/modules/colors/`.
2. Build your page component (`ColorsPage.tsx`) using shared toddler UI components (`BigButton`, `PlayCard`, `CelebrateBurst`) and `audioService`.
3. Export a `LearningModuleDefinition` from `src/modules/colors/index.ts`:

   ```ts
   import { Palette } from 'lucide-react';
   import type { LearningModuleDefinition } from '@/core/modules/types';
   import { ColorsPage } from './ColorsPage';

   export const colorsModule: LearningModuleDefinition = {
     id: 'colors',
     route: '/colors',
     order: 3,
     titleKey: 'modules.colors.title',
     shortTitleKey: 'modules.colors.shortTitle',
     descriptionKey: 'modules.colors.description',
     icon: Palette,
     accentColor: '#FF85B3',
     accentDark: '#D45285',
     accentTint: '#FFF0F6',
     component: ColorsPage,
   };
   ```

4. Register it in `src/core/modules/registerBuiltIns.ts`:

   ```ts
   moduleRegistry.register(colorsModule);
   ```

5. Add matching translation keys (`modules.colors.*`) to each language pack in `src/languages/packs/`.

Routes, Home launcher tiles, and the mobile navigation dock update automatically.

---

## How to Add a New Language Pack

1. Create `src/languages/packs/<code>/index.ts` implementing the `LanguagePack` interface from `src/languages/types.ts`.
   - Set `locale` (e.g., `"es-ES"`, `"ar-SA"`, `"hi-IN"`).
   - Configure `script`:
     - `direction`: `'ltr'` or `'rtl'`
     - `hasCase`: `false` for unicase scripts (Arabic, Hindi, Japanese, etc.)
     - `gridColumns`: tuned to the script's letter count
     - `fontFamily`: optional script-friendly local font stack
   - Provide `translations`, `alphabet.letters`, and `calculator` speech references.
2. Register the pack during startup in `src/core/i18n/index.ts` (or call `registerLanguagePack(spanishPack)`).
3. It will automatically appear in **Parent Settings → Language Pack**. Changing it updates `i18next`, `<html lang>`, `<html dir>`, Alphabet letters, and Calculator speech.

---

## How to Add Images and Audio

1. Place optimized images under `public/assets/alphabet/<code>/` (SVG or WebP recommended).
2. Place optional recorded voice files (MP3/OGG/WebM) under `public/assets/audio/<code>/` and reference them via `audio.<slot>.file` in your language pack.
   - When `file` is omitted, `AudioService` automatically falls back to offline browser `speechSynthesis` (and then a gentle Web Audio chime if speech isn't supported).
3. To regenerate the default English SVGs, tiny WAV SFX, PWA PNG icons, and `public/assets/manifest.json`:

   ```bash
   npm run generate:assets
   npm run verify:assets
   ```

`npm run build` automatically runs `npm run verify:assets` so missing files are caught immediately.

---

## Deploying

This app compiles to pure static files in `dist/` and works on any static host (Cloudflare Pages, Netlify, Vercel, GitHub Pages, S3/CloudFront):

1. Run `npm run build`.
2. Deploy the `dist/` directory.
3. Configure SPA fallback so unknown paths rewrite to `/index.html` (required for React Router routes like `/alphabet`, `/calculator`, and `/settings`).
4. Ensure HTTPS is enabled so the PWA service worker can register and cache assets for offline play.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full architecture overview.
