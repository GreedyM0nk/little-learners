# Kalpika Console – Little Learners’

A magical, modular, offline-ready, ad-free learning world for children aged 2–5 — powered by one shared React + TypeScript + Vite + Capacitor 8 codebase across Web/PWA, Android, and iOS.

## What’s Included (Kalpika Brand · Phases 1–6)

**11 independently registered learning modules** inside a toddler-friendly 4-tab navigation (`Home`, `Learn`, `Stories`, `Parent`):

1. **ABC Learning (`/alphabet`)**: Explore grid with script-appropriate grouping (`A–Z` English, 50 Bengali vowels/consonants, 46 Hindi Devanagari vowels/consonants), interactive flashcards with separate **Letter / Word / Sound / Hear All** replay, optional auto-pronunciation/progression, and Letter Recognition Game.
2. **Numbers (`/numbers`)**: `0–20` (localized glyphs `0–9`, `০–৯`, `०–९`) with **Explore**, **Count**, **Find**, and **Next** sequence activities.
3. **Calculator (`/calculator`)**: Talking keypad (`0–10`, `+`, `−`, `=`, Backspace, Clear), localized digit display with identical arithmetic across languages, toddler-safe mode, explorer mode (`0–20`), and **Count & See** visual equation mode.
4. **Colors (`/colors`)**: 10 colors with non-color pattern marks, **Explore**, **Quiz**, and **Match** modes.
5. **Shapes (`/shapes`)**: 8 scalable inline SVG shapes with **Explore**, **Quiz**, and **Match** modes.
6. **Animals (`/animals`)**: 12 domestic, wild, and bird friends with custom local SVG illustrations, 12 bundled synthesized WAV previews (gated `secondaryAudioVerified: false` so `Sound` matching quiz stays hidden pending authentic recordings), and active **Explore**, **Listen**, **Name**, **Quiz** activities.
7. **Fruits (`/fruits`)**: 8 illustrated fruits reusing `VocabularyModuleView` (**Explore**, **Listen**, **Name**, **Quiz**).
8. **Vegetables (`/vegetables`)**: 8 illustrated vegetables reusing `VocabularyModuleView`.
9. **Vehicles (`/vehicles`)**: 8 illustrated vehicles across road, sky, and water reusing `VocabularyModuleView`.
10. **Everyday Objects (`/objects`)**: 8 familiar home and play objects reusing `VocabularyModuleView`.
11. **Picture Stories (`/stories`)**: Reusable `StoryReaderView` engine with **3 original short toddler stories** (*Sunny’s Garden Morning*, *Pip the Little Blue Bus*, *Sleepy Owl’s Bedtime*), 12 custom SVG page illustrations, localized English/Bengali/Hindi editions, **Read Aloud**, **Replay**, **Next/Previous**, **tap-to-hear vocabulary chips**, **Auto/Manual narration**, and reduced-motion support.

Plus platform capabilities:

- **Multilingual Learning (`en`, `bn`, `hi`)**: Lazy-loaded language packs for **English (`en`)**, **Bengali (`bn`)**, and **Hindi (`hi`)**, child-friendly visual language selector (`English`, `বাংলা`, `हिन्दी`), parent-controlled available languages, strict voice guard blocking English TTS voices from reading Bengali/Hindi text, and bundled offline **OFL-1.1** fonts (`@fontsource/fredoka`, `@fontsource/nunito`, `@fontsource/noto-sans-bengali`, `@fontsource/noto-sans-devanagari`). Note: Bengali and Hindi packs are marked `draft-unreviewed` pending native-speaker translation and pronunciation review (see [docs/LOCALIZATION_REVIEW.md](docs/LOCALIZATION_REVIEW.md)).
- **Local IndexedDB Progress Tracking (v2)** (`src/core/progress/indexedDbTracker.ts`): Automatic v1→v2 migration preserving Phase 4 data; tracks per-language learned letters, vocabulary, completed stories, quiz attempts, best scores, active language, and recent activity — 100% private and local with graceful in-memory fallback.
- **Protected Parent Section (`/dashboard` & `/settings`)**: Accessible adult verification math gate (`ParentGate`) guarding both the Parent Dashboard (overall + per-language summaries, activity timeline, JSON export, double-confirmed reset) and Parent Settings (available languages, module toggles, counting objects, difficulty, speech & SFX volumes, auto-pronunciation/progression, visual counting, letter cases, reduced animations, themes).
- **Security & Quality**: `npm audit --omit=dev` reports **0 production vulnerabilities** (see [docs/SECURITY.md](docs/SECURITY.md)). Flat ESLint config included (`npm run lint`).

> **Privacy First**: Zero backend, zero login, zero ads, zero tracking, zero paid APIs.

---

## Commands

```bash
npm install
npm run dev              # Development server
npm run verify:assets    # Verify all 101 local SVG & WAV assets
npm run lint             # ESLint static checks (src + e2e)
npm run typecheck        # Strict TypeScript check
npm test                 # Vitest unit & integration tests
npm run build            # Verify assets + typecheck + production PWA build
npm run build:mobile     # Build web bundle and sync into android/ & ios/ (Capacitor 8)
PW_CHANNEL=chrome npm run test:e2e  # Playwright E2E + multilingual + offline matrix
```

---

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Modular architecture, registries, engines, and extension points.
- [docs/MOBILE_ARCHITECTURE.md](docs/MOBILE_ARCHITECTURE.md) — Shared Capacitor 8 architecture, Android Studio/APK/AAB & iOS Xcode instructions.
- [docs/LOCALIZATION_REVIEW.md](docs/LOCALIZATION_REVIEW.md) — Bengali (`bn`) and Hindi (`hi`) localization review checklist & native-speaker review status.
- [docs/AUDIO_ASSETS.md](docs/AUDIO_ASSETS.md) — Bundled SFX, animal call WAVs, language manifests, and recorded speech requirements.
- [docs/SECURITY.md](docs/SECURITY.md) — Security audit status, compatible upgrades, and remaining build-time advisories.
