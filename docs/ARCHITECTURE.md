# Architecture Guide — Little Learners (Phase 3)

Little Learners separates the **application shell**, **module registry**, **multi-script language packs**, **shared UI & counting-object library**, **centralized audio engine**, **shared animation presets**, **reusable quiz engine**, and **pure calculator engine** so new preschool modules and language packs plug in with minimal edits.

## Architectural Layers

1. **Application Shell (`src/app/`)**
   - `App.tsx`: Wraps routes in `<Suspense>` and `<MotionConfig reducedMotion={preferences.reducedMotion ? 'always' : 'user'}>`, filtering mounted routes by `isModuleEnabled(preferences, mod.id)`.
   - `AppContext.tsx`: Syncs versioned `ParentPreferences` (v3), active `LanguagePack`, `data-reduced-motion`, theme, online status, and `AudioService`.
   - `AppShell.tsx`: Sticky header + responsive bottom navigation dock dynamically reading enabled modules (`Home` + up to 5 compact icons fitting cleanly at `320px`).
   - `HomePage.tsx`: Responsive launcher grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`) driven directly by enabled modules.
   - `ParentSettingsPage.tsx`: Controls audio, difficulty, visual counting, global counting object, reduced motion, theme, language, and **per-module enable/disable toggles**.

2. **Shared Component & Counting-Object Library (`src/shared/components/`)**
   - `CountingObjectIcon.tsx` & `CountingObjects.tsx`: Single source of truth reused by both **Numbers** and **Calculator** (`apple`, `ball`, `star`, `heart`, `flower`, `duck`). Calculator keeps thin re-exports for backward compatibility.
   - `ModeTabs.tsx`: Reusable accessible tab switcher (`role="group"`, `aria-pressed`) used by Colors, Shapes, and Numbers.
   - `CelebrateBurst.tsx` & `GentleEncouragement.tsx`: Shared positive reinforcement and non-punishing retry banners.

3. **Registered Learning Modules (`src/modules/`)**
   - `alphabet` (order `1`, `/alphabet`): Explore, Flashcard (auto-pronounce + auto-advance), Letter Quiz.
   - `numbers` (order `2`, `/numbers`): Explore `0–20`, Counting Game, Number Recognition, Number Sequence.
   - `calculator` (order `3`, `/calculator`): Talking Keypad + `Count & See` visual equation mode.
   - `colors` (order `4`, `/colors`): 10 colors — Explore, Recognition Quiz, Color Matching. Accessible non-color pattern marks (`ColorPatternMark`) ensure color is never the sole cue.
   - `shapes` (order `5`, `/shapes`): 8 scalable inline SVG shapes (`ShapeGraphic`) — Explore, Recognition Quiz, Shape Matching.

4. **Language Packs & Templates (`src/languages/`)**
   - `LanguagePack` supports `alphabet`, `colors`, `shapes`, `numbers`, `calculator`, `translations`, and `script` metadata (`direction`, `hasCase`, `fontFamily`, `numerals`, `gridColumns`).
   - `formatNumberForLanguage(value, pack)` renders digits in localized numeral systems (`০–৯` Bengali, `०–९` Hindi, `0–9` English).
   - Placeholder templates live in `src/languages/packs/templates/` (`bn.template.ts`, `hi.template.ts`) with `[TODO: ...]` markers so they are **not** accidentally shipped as finished translations.

5. **Future Extension Points**
   - **Animals Module**: Create `src/modules/animals/`, add `animals` data to `LanguagePack`, register in `registerBuiltIns.ts`.
   - **Storytelling Module**: Sequence page narration using `audioService.playSequence()` and `CARD_TRANSITION_VARIANTS`.
   - **Progress Tracking**: Replace `NoopProgressTracker` in `src/core/progress/types.ts` with a local IndexedDB adapter; all 5 modules already emit semantic `ProgressEvent`s (`item_viewed`, `audio_played`, `equation_solved`, `activity_completed`).
