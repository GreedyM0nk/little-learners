# Little Learners

A playful, modular, offline-ready, ad-free preschool learning platform for children aged 2–5.

## What’s Included (Phase 4)

Six independently registered learning modules:

1. **ABC Learning (`/alphabet`)**: Explore grid (`A–Z`), interactive flashcards with separate **Letter / Word / Sound (Phonic) / Hear All** replay buttons, optional auto-pronunciation and auto-progression, and the Letter Recognition Game.
2. **Numbers (`/numbers`)**: Numbers `0–20` with **Explore** (spoken numbers + shared counting objects), **Count** (count the objects), **Find** (number recognition by ear), and **Next** (simple sequence prediction).
3. **Calculator (`/calculator`)**: Talking keypad (`0–10`, `+`, `−`, `=`, Backspace, Clear), toddler-safe non-negative mode, explorer mode (`0–20`), and **Count & See** visual equation mode (`2 + 3 = 5` apples/balls/stars/hearts/flowers/ducks).
4. **Colors (`/colors`)**: 10 colors (`Red`, `Blue`, `Green`, `Yellow`, `Orange`, `Purple`, `Pink`, `Black`, `White`, `Brown`) with **Explore**, **Quiz**, and **Color Matching** modes. Every swatch includes a non-color pattern mark and text label so color is never the sole differentiator.
5. **Shapes (`/shapes`)**: 8 scalable SVG shapes (`Circle`, `Square`, `Triangle`, `Rectangle`, `Oval`, `Star`, `Heart`, `Diamond`) with **Explore** (real-world associations + side hints), **Quiz**, and **Shape Matching** modes.
6. **Animals (`/animals`)**: 12 domestic, wild, and bird friends (`dog`, `cat`, `cow`, `goat`, `horse`, `lion`, `elephant`, `tiger`, `monkey`, `duck`, `parrot`, `owl`) powered by the **reusable generic vocabulary learning engine** (`VocabularyModuleView`) with **Explore**, **Listen & Identify**, **Match Name**, **Match Sound**, and **Quiz** activities.

Plus core platform capabilities:

- **Reusable Quiz Engine** (`src/core/quiz/engine.ts`): 3 difficulties (`Beginner` 2 choices, `Intermediate` 3, `Advanced` 4), gentle retries, zero timers or harsh penalties.
- **Centralized Audio Service** (`src/core/audio/audioService.ts`): Separate **Speech** and **Sound Effects** volume sliders, anti-overlap guards, replay, autoplay unlock, local WAV SFX, and automatic fallback (local MP3/OGG → offline Web Speech API → gentle Web Audio chime).
- **Shared Animation System** (`src/core/animation/presets.ts`): Gentle, non-flashing springs, star/sparkle bursts, retry nudges, and full respect for OS `prefers-reduced-motion` and parent **Reduced Animations**.
- **Parent Settings (`/settings`)**: Enable/disable individual learning modules, global counting objects picker, difficulty modes, auto-pronunciation, auto-progression, visual counting toggle, separate volumes, letter cases, reduced animations, language pack selector, themes (`Sunny`, `Sky`, `Meadow`), and reset defaults.
- **Multilingual Ready**: Full English pack active; clearly marked placeholder templates for **Bengali (`bn`)** and **Hindi (`hi`)** with unicase config and localized numeral systems (`০–৯`, `०–९`).

> **Privacy First**: Zero backend, zero login, zero ads, zero tracking, zero runtime AI or paid APIs. All preferences stay locally on the device.

---

## Project Structure

```text
src/
├── app/                   # AppShell, AppRoutes, AppContext, HomePage, ParentSettingsPage
├── core/
│   ├── animation/         # Shared Framer Motion presets (presets.ts)
│   ├── assets/            # Asset manifest resolver & AudioReference types
│   ├── audio/             # Centralized AudioService
│   ├── i18n/              # i18next setup & document lang/dir/font syncing
│   ├── modules/           # ModuleRegistry & registerBuiltIns.ts (5 modules)
│   ├── progress/          # Privacy-safe NoopProgressTracker interface
│   ├── quiz/              # Reusable generic multiple-choice quiz engine
│   ├── storage/           # Versioned localStorage ParentPreferences (v3)
│   └── theme/             # Sunny / Sky / Meadow theme tokens
├── languages/
│   ├── packs/en/          # Complete English pack (alphabet, colors, shapes, numbers, calc)
│   ├── packs/templates/   # Placeholder Bengali (bn) & Hindi (hi) templates
│   ├── formatters.ts      # Localized numeral formatting helper
│   ├── registry.ts        # LanguagePack registry
│   └── types.ts           # Full multi-script LanguagePack contracts
├── modules/
│   ├── alphabet/          # Explore, Flashcards, LetterQuizGame
│   ├── numbers/           # Explore (0–20), Counting, Recognition, Sequence
│   ├── calculator/        # Pure engine, Keypad, VisualCountingEquation
│   ├── colors/            # Explore (10), Quiz, Match
│   └── shapes/            # Explore (8 SVGs), Quiz, Match
└── shared/components/     # BigButton, PlayCard, CelebrateBurst, GentleEncouragement,
                           # ModeTabs, CountingObjectIcon, CountingObjects, MascotFace
```

---

## Commands

```bash
npm install
npm run dev              # Development server
npm run verify:assets    # Verify bundled SVGs, SFX, and manifest (45 assets)
npm run lint             # ESLint static checks (src + e2e)
npm run typecheck        # Strict TypeScript check
npm test                 # Vitest unit & integration tests
npm run build            # Verify assets + typecheck + production PWA build
PW_CHANNEL=chrome npm run test:e2e  # Playwright E2E + responsive matrix (320px–1440px)
```

See [docs/SECURITY.md](docs/SECURITY.md) for the dependency audit baseline and unresolved major-version advisories.

---

## Adding Learning Content or Modules

- **New Alphabet / Color / Shape / Number content**: Add entries to `src/languages/packs/<code>/index.ts` without touching UI components.
- **New Language Pack**: Copy `src/languages/packs/templates/bn.template.ts` or `hi.template.ts`, replace all `[TODO: ...]` strings with native-speaker-reviewed translations, supply verified recorded audio clips, and register via `registerLanguagePack()` in `src/core/i18n/index.ts`.
- **New Module**: Create `src/modules/<name>/index.ts` exporting `LearningModuleDefinition`, register it in `src/core/modules/registerBuiltIns.ts`, and add `modules.<name>.*` keys to the language pack. Routes, Home tiles, bottom navigation, and Parent Settings toggles update automatically.

---

## Known Limitations & Future Roadmap (Phase 4)

- Human-recorded MP3/OGG speech clips (136 optional entries in `public/assets/audio/audio-manifest.json`) are not yet supplied; offline browser `speechSynthesis` acts as fallback during development.
- Bengali and Hindi templates contain `[TODO]` placeholders and are intentionally **not** registered as active languages until native-speaker translations and verified recordings are supplied.
- **Recommended Phase 4 extensions**:
  - **Animals module** (habitats, sounds, and matching).
  - **Storytelling / Picture Books** (interactive read-along pages reusing `AudioService`).
  - **Local Progress Dashboard** (parent-only summary backed by IndexedDB implementing `ProgressTracker` in `src/core/progress/types.ts`).
  - Studio-recorded voice packs for English, Bengali, and Hindi.
