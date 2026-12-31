# Little Learners

A playful, modular, offline-ready, ad-free educational web application for toddlers aged 2–5.

## What’s Included (Phase 2)

- **ABC Alphabet (`Explore`, `Card`, `Game`)**:
  - **Explore Mode**: All 26 English letters (`A–Z`) in a colorful, responsive grid with custom local SVG illustrations and uppercase/lowercase support.
  - **Interactive Flashcard Mode**: Large letter pairs (`A a`), custom illustrations, separate **Letter**, **Word**, **Sound (Phonic)**, and **Hear All** replay buttons, friendly card animations, keyboard arrows, optional **auto-pronunciation**, and optional parent-controlled **auto-progression** with pause/play control.
  - **Letter Recognition Game**: Powered by a reusable, non-punishing quiz engine (`src/core/quiz/engine.ts`). Supports **Beginner** (2 choices), **Intermediate** (3 choices), and **Advanced** (4 choices), gentle encouragement and retry on incorrect answers, cheerful celebration + sparkles on correct answers, optional hint card, and zero timers or penalties.
- **Talking Calculator (`Keypad`, `Count & See`)**:
  - **Learning (Keypad) Mode**: Big colorful buttons (`0–10`), `+`, `−`, `=`, **Backspace**, and **Clear** (`C`); spoken numbers, operators, and complete equations; animated results; and **Toddler-safe mode** preventing negative results.
  - **Visual Counting (`Count & See`) Mode**: Displays full equations using configurable child-friendly objects (apples, balls, stars, hearts, flowers, ducks) — e.g., `2 + 3 = 5` shows 2 apples + 3 apples = 5 apples. Supports addition and subtraction for results `0–10`, quick example chips, gentle subtraction highlighting, and a parent toggle to enable or disable the mode.
- **Centralized Audio System**: Separate **Speech** and **Sound Effects** volume sliders, semantic playback helpers, anti-overlap speech guards, replay support, gentle `retry` SFX, browser autoplay unlock, and graceful fallback from local recorded MP3/OGG files → offline Web Speech API → gentle Web Audio chime.
- **Shared Animation System**: Reusable Framer Motion presets (`src/core/animation/presets.ts`) with gentle toy-like springs, star/sparkle celebrations, non-punishing retry nudges, and full support for both OS `prefers-reduced-motion` and parent **Reduced Animations** preference.
- **Parent Settings**: Separate speech & SFX volume sliders, voice/SFX toggles, auto-pronunciation, auto-progression, 3-tier letter game difficulty, calculator safety mode, visual counting mode toggle, letter case toggle, reduced animations toggle, language selector, color themes (`Sunny`, `Sky`, `Meadow`), reset defaults, and offline status.

> **Privacy First**: Zero backend, zero login, zero ads, zero tracking, zero runtime AI or external font/API requests. All preferences stay locally on the device.

---

## Tech Stack

- React 19 + TypeScript (strict)
- Vite 6 + Tailwind CSS v4
- React Router v7 (with `<Suspense>` ready for lazy-loaded modules)
- `i18next` + `react-i18next`
- Framer Motion (`<MotionConfig reducedMotion>`)
- Howler.js + Web Audio API fallback + offline Web Speech API fallback
- `vite-plugin-pwa` (Workbox offline caching)
- Vitest + React Testing Library + Playwright

---

## Project Structure

```text
src/
├── app/                   # App shell, routes, context, HomePage, ParentSettingsPage
├── core/
│   ├── animation/         # Shared Framer Motion presets (presets.ts)
│   ├── assets/            # Asset manifest resolver & AudioReference types
│   ├── audio/             # Centralized AudioService (speech/SFX volumes, replay, fallback)
│   ├── i18n/              # i18next setup & document lang/dir/font syncing
│   ├── modules/           # Declarative ModuleRegistry & built-in registrations
│   ├── progress/          # Privacy-safe NoopProgressTracker contract
│   ├── quiz/              # Reusable generic multiple-choice quiz engine
│   ├── storage/           # Versioned localStorage ParentPreferences (v2 + v1 migration)
│   └── theme/             # Sunny / Sky / Meadow theme tokens
├── languages/
│   ├── packs/en/          # Complete English language pack (letters, phonics, quiz, calc)
│   ├── registry.ts        # LanguagePack registry
│   └── types.ts           # Full TypeScript contracts for multi-script packs
├── modules/
│   ├── alphabet/          # Explore grid, Flashcard, and LetterQuizGame
│   └── calculator/        # Pure engine, Keypad, CountingObjects, VisualCountingEquation
└── shared/components/     # BigButton, PlayCard, CelebrateBurst, GentleEncouragement, MascotFace
```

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

Playwright end-to-end tests (uses installed Chromium or set `PW_CHANNEL=chrome` for system Chrome):

```bash
npx playwright install chromium
npm run test:e2e
```

---

## How to Create a New Learning Module

1. Create a folder under `src/modules/<your-module>/`, for example `src/modules/colors/`.
2. Build your page component (`ColorsPage.tsx`) using shared components (`BigButton`, `PlayCard`, `CelebrateBurst`, `GentleEncouragement`), animation presets (`src/core/animation/presets.ts`), and `audioService`.
3. Optionally reuse `createQuizRound` / `evaluateQuizAnswer` from `src/core/quiz/engine.ts` for any matching or recognition game.
4. Export a `LearningModuleDefinition` from `src/modules/colors/index.ts` (you may wrap the page in `React.lazy` — `AppRoutes` already wraps routes in `<Suspense>`).
5. Register it in `src/core/modules/registerBuiltIns.ts`:

   ```ts
   moduleRegistry.register(colorsModule);
   ```

6. Add matching translation keys (`modules.colors.*`) to each language pack in `src/languages/packs/`.

Routes, Home launcher tiles, and the navigation dock update automatically.

---

## How to Add a New Language Pack (e.g., Hindi or Bengali)

1. Create `src/languages/packs/<code>/index.ts` implementing `LanguagePack` from `src/languages/types.ts`.
   - Set `locale` (e.g., `"hi-IN"`, `"bn-IN"`).
   - Configure `script`:
     - `direction`: `'ltr'` or `'rtl'`
     - `hasCase`: `false` for unicase scripts (Hindi, Bengali, Arabic, Japanese, etc.)
     - `gridColumns`: tuned to the script's letter count (never assumes 26!)
     - `fontFamily`: optional script-friendly font stack (applied automatically via `--ll-script-font`)
   - Provide `translations`, `alphabet.letters`, `alphabet.quiz` (`promptTemplate` with `{{letter}}`, `successPhrases`, `retryPhrases`), and `calculator` speech + `countingSymbols`.
2. Register the pack in `src/core/i18n/index.ts` via `registerLanguagePack(hindiPack)`.
3. It will automatically appear in **Parent Settings → Language Pack**.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/AUDIO_ASSETS.md](docs/AUDIO_ASSETS.md) for complete Hindi/Bengali examples and audio asset conventions.

---

## How to Register Audio Assets & Illustrations

- **Illustrations**: Place optimized SVGs or WebPs under `public/assets/alphabet/<code>/` and reference them in the language pack (`imagePath` + `imageAssetId`). Run `npm run generate:assets` / `npm run verify:assets`.
- **Core SFX**: Bundled WAV files live in `public/assets/audio/sfx/` (`tap.wav`, `pop.wav`, `flip.wav`, `bump.wav`, `retry.wav`, `chime.wav`, `success.wav`).
- **Optional Speech Recordings**: See `public/assets/audio/audio-manifest.json` and [docs/AUDIO_ASSETS.md](docs/AUDIO_ASSETS.md) for the exact expected file paths for recorded voice packs.

---

## How to Extend the Quiz Engine & Calculator

- **Quiz Engine (`src/core/quiz/engine.ts`)**: Pass any array of items + `getId` selector + `difficulty` (`beginner` = 2, `intermediate` = 3, `advanced` = 4) to `createQuizRound()`. Handle clicks with `evaluateQuizAnswer()`.
- **Calculator (`src/modules/calculator/engine.ts`)**: Add new operators to `CalculatorOperator`, define their evaluation branch in `evaluateCalculator()`, and add matching localized speech entries in `CalculatorSpeechPack.operators`. To add new counting objects (e.g., bananas, cats, cars), add an entry to `countingSymbols` in the language pack and a matching inline SVG case in `CountingObjectIcon.tsx`.

---

## Known Limitations & Recommended Phase 3

- Recorded human voice MP3/OGG files for English letters, words, phonics, and numbers are not yet supplied (listed in `public/assets/audio/audio-manifest.json`); browser `speechSynthesis` provides offline speech fallback.
- `package.json` does not currently include an ESLint script (strict TypeScript checking via `tsc -b --noEmit` is used).
- **Recommended Phase 3**: Supply warm studio-recorded English voice assets, add first additional language packs (Hindi/Bengali/Spanish), and add **Colors & Shapes** and **Numbers 1–20** learning modules reusing the Phase 2 quiz engine and audio/animation systems.
