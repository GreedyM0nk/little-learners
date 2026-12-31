# Architecture Guide — Little Learners (Phase 2)

Little Learners is a modular, privacy-first, offline-ready React + TypeScript application designed for children aged 2–5. Its architecture separates the **application shell**, **module registry**, **language packs**, **centralized audio engine**, **shared animation presets**, **reusable quiz engine**, **pure calculation engine**, and **UI theme** so new languages, games, and learning modules can be added with minimal edits.

## Architectural Layers

1. **Application Shell (`src/app/`)**
   - `App.tsx`: Wraps routes in `<Suspense>` (supporting `React.lazy` modules) and `<MotionConfig reducedMotion={preferences.reducedMotion ? 'always' : 'user'}>`.
   - `AppContext.tsx`: Holds `ParentPreferences` (v2 with automatic v1 migration), active `LanguagePack`, `data-reduced-motion` sync, online/offline status, and `AudioService` synchronization (separate speech & SFX volumes).
   - `AppShell.tsx`: Mobile-first header + bottom icon navigation dock reading from `moduleRegistry`, using shared `PAGE_TRANSITION` preset and localized `aria-label`s.
   - `HomePage.tsx`: Launcher tiles rendered directly from registered modules.
   - `ParentSettingsPage.tsx`: Parent-only controls persisted to versioned `localStorage`.

2. **Module Registry (`src/core/modules/`)**
   - Contract: `LearningModuleDefinition` (`id`, `route`, `order`, `titleKey`, `shortTitleKey`, `descriptionKey`, `icon`, `accentColor`, `accentDark`, `accentTint`, `component`, `enabled`).
   - Registration lives in `registerBuiltIns.ts`. Adding a new module requires zero edits to `HomePage`, `AppShell`, or `AppRoutes`.

3. **Language Packs & Multi-Script Layout (`src/languages/`, `src/core/i18n/`)**
   - `LanguagePack` bundles `i18next` translations, `script` metadata (`direction: 'ltr' | 'rtl'`, `hasCase`, `fontFamily`, `gridColumns`, `scriptName`), alphabet entries (`letters`, `word`, `phonicLabel`, image & audio refs), `alphabet.quiz` prompt/feedback config, and calculator speech + configurable `countingSymbols`.
   - `applyDocumentLanguage()` sets `<html lang>`, `<html dir>`, and `--ll-script-font` automatically.
   - Zero UI components assume English, uppercase/lowercase pairs, LTR layout, or 26 letters.

4. **Centralized Audio Service (`src/core/audio/audioService.ts`)**
   - Unlocks cleanly on the first user interaction (`pointerdown`, `keydown`, or explicit call).
   - Independent `speechVolume` and `sfxVolume` controls (with backward-compatible `volume` support).
   - Plays local SFX (`/assets/audio/sfx/*.wav`, including gentle `retry.wav`) via **Howler.js**, with synthesized **Web Audio API** fallback tones.
   - Plays spoken `AudioReference` items via local recorded file → offline Web Speech API (`speechSynthesis` using active pack locale) → gentle Web Audio chime.
   - Semantic helpers: `playLetter`, `playWord`, `playPhonic`, `playNumber`, `playOperator`, `playSuccess`, `playRetry`, `playUiTap`.
   - Supports `playSequence`, `replayLast`, and `stopSpeech` with token-based anti-overlap cancellation and proper timer cleanup.

5. **Shared Animation System (`src/core/animation/presets.ts`)**
   - Exports `GENTLE_SPRING`, `SOFT_EASE`, `BUTTON_PRESS_MOTION`, `CARD_TRANSITION_VARIANTS`, `RESULT_POP_VARIANTS`, `GENTLE_ENCOURAGE_VARIANTS`, `CELEBRATE_POP_VARIANTS`, `COUNTING_ITEM_TRANSITION`, and `PAGE_TRANSITION`.
   - Shared feedback components: `CelebrateBurst` (stars/sparkles) and `GentleEncouragement` (non-punishing warm banners with icon + text).

6. **Reusable Quiz Engine (`src/core/quiz/engine.ts`)**
   - Pure, framework-free, generic over any item type `<T>`.
   - Supports 3 difficulty levels: `beginner` (2 choices), `intermediate` (3 choices), `advanced` (4 choices), capped cleanly to available items.
   - Injectable RNG for deterministic unit tests.
   - Non-punishing retry state machine (`playing` → `retry` → `correct`) with zero timers or penalties.

7. **Pure Calculator Engine (`src/modules/calculator/engine.ts`)**
   - Framework-free state machine handling `0–10`, `+`, `−`, `=`, `backspace`, and `C`.
   - `getCalculatorRules('toddler' | 'explorer')` preserves toddler-safe mode (no negative results) and explorer mode (sums to 20, signed subtraction).
   - `VISUAL_COUNTING_RULES` restricts Visual Counting Mode to results strictly between `0` and `10`.
   - `getVisualEquationParts()` cleanly separates calculation logic from visual rendering (`VisualCountingEquation.tsx` + `CountingObjectIcon.tsx`).

8. **Future Language Pack Example (Hindi / Bengali Skeleton)**

```ts
// Example: src/languages/packs/hi/index.ts
import type { LanguagePack } from '../../types';

export const hindiLanguagePack: LanguagePack = {
  code: 'hi',
  locale: 'hi-IN',
  nativeName: 'हिन्दी',
  script: {
    direction: 'ltr',
    hasCase: false, // Devanagari is unicase — lowercase glyph UI hides automatically!
    fontFamily: '"Noto Sans Devanagari", system-ui, sans-serif',
    scriptName: 'Devanagari',
    gridColumns: { base: 3, sm: 4, md: 5, lg: 6 },
  },
  // Provide translations, alphabet.letters (any count), alphabet.quiz, and calculator...
} as LanguagePack;
```

```ts
// Example: src/languages/packs/bn/index.ts
import type { LanguagePack } from '../../types';

export const bengaliLanguagePack: LanguagePack = {
  code: 'bn',
  locale: 'bn-IN',
  nativeName: 'বাংলা',
  script: {
    direction: 'ltr',
    hasCase: false, // Bengali is unicase
    fontFamily: '"Noto Sans Bengali", system-ui, sans-serif',
    scriptName: 'Bengali Script',
    gridColumns: { base: 3, sm: 4, md: 5, lg: 6 },
  },
  // Provide translations, alphabet.letters (any count), alphabet.quiz, and calculator...
} as LanguagePack;
```

Register either pack in `src/core/i18n/index.ts` via `registerLanguagePack(hindiLanguagePack)` — no changes to Alphabet, Quiz, Calculator, or Settings UI are required.

9. **Asset Manifests & PWA Offline Support**
   - `public/assets/manifest.json`: Bundled SVG illustrations and WAV SFX verified by `scripts/verify-assets.mjs` during `npm run build`.
   - `public/assets/audio/audio-manifest.json`: Optional recorded speech clip paths documented for future voice recording packs.
   - `vite-plugin-pwa`: Precaches JS, CSS, HTML, SVGs, PNG icons, WAV SFX, and JSON manifests for offline use.
