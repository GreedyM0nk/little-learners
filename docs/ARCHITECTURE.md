# Architecture Guide — Little Learners

Little Learners is a modular, privacy-first, offline-ready React + TypeScript application designed for children aged 2–5. Its architecture separates the **application shell**, **module registry**, **language packs**, **audio engine**, **asset manifest**, **pure calculation engine**, and **UI theme** so new languages, games, and learning modules can be added with minimal edits.

## Architectural Layers

1. **Application Shell (`src/app/`)**
   - `App.tsx`: Wraps the app in `<MotionConfig reducedMotion="user">`, `AppProvider`, and `BrowserRouter`, generating `<Route>` entries dynamically from `moduleRegistry`.
   - `AppContext.tsx`: Holds `ParentPreferences`, active `LanguagePack`, online/offline status, and audio service synchronization.
   - `AppShell.tsx`: Mobile-first header + bottom icon navigation dock reading from `moduleRegistry`.
   - `HomePage.tsx`: Launcher tiles rendered directly from registered modules.
   - `ParentSettingsPage.tsx`: Parent controls persisted to versioned `localStorage`.

2. **Module Registry (`src/core/modules/`)**
   - Contract: `LearningModuleDefinition` (`id`, `route`, `order`, `titleKey`, `shortTitleKey`, `descriptionKey`, `icon`, `accentColor`, `accentDark`, `accentTint`, `component`, `enabled`).
   - Registration lives in `registerBuiltIns.ts`. Adding a new module requires zero edits to `HomePage`, `AppShell`, or `AppRoutes`.

3. **Language Packs & Script Layout (`src/languages/`, `src/core/i18n/`)**
   - `LanguagePack` bundles `i18next` translations, `script` metadata (`direction: 'ltr' | 'rtl'`, `hasCase`, `fontFamily`, `gridColumns`, `scriptName`), alphabet entries (`letters`, `word`, `phonicLabel`, image & audio refs), and calculator speech definitions.
   - Alphabet UI components never hardcode English letters or assume uppercase/lowercase pairs or 26 letters.

4. **Centralized Audio Service (`src/core/audio/audioService.ts`)**
   - Unlocks cleanly on the first user interaction (`pointerdown`, `keydown`, or explicit call).
   - Plays local SFX (`/assets/audio/sfx/*.wav`) via **Howler.js**, with a synthesized **Web Audio API** tone fallback.
   - Plays spoken `AudioReference` items via:
     1. Local recorded file via Howler.js (when `ref.file` is defined).
     2. Offline browser **Web Speech API** (`speechSynthesis`) using the active language pack's BCP-47 `locale`.
     3. Gentle Web Audio chime if speech synthesis is unavailable.
   - Supports cancellable sequences (`playSequence`) so fast toddler tapping never causes overlapping audio chaos.

5. **Asset Manifest (`public/assets/manifest.json`, `src/core/assets/manifest.ts`)**
   - Every generated SVG illustration and WAV sound effect is indexed in `public/assets/manifest.json`.
   - `scripts/verify-assets.mjs` runs automatically during `npm run build` to guarantee no missing asset references.

6. **Pure Calculator Engine (`src/modules/calculator/engine.ts`)**
   - Framework-free state machine handling `0–10`, `+`, `−`, `=`, and `C`.
   - Supports `toddler` mode (blocks negative results with `negative_blocked` event) and `explorer` mode (allows sums up to 20 and signed subtraction).

7. **Future Progress Tracking (`src/core/progress/types.ts`)**
   - Defines `ProgressTracker`, `ProgressEvent`, and `ModuleProgress`.
   - Version 1 binds `NoopProgressTracker` so modules emit semantic events without collecting any personal data or calling a backend.

8. **PWA & Offline Support (`vite.config.ts`)**
   - Uses `vite-plugin-pwa` with Workbox `generateSW` and `autoUpdate` registration.
   - Precaches JS, CSS, HTML, local SVGs, PNG icons, WAV SFX, and `manifest.json` for offline use after initial installation.
