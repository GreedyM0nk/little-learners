# Audio Assets Guide (Phase 3)

Little Learners uses a centralized, offline-friendly audio service (`src/core/audio/audioService.ts`) with three playback tiers:

1. **Local Recorded Audio Files** (Howler.js) — when `AudioReference.file` is set and present.
2. **Offline Browser Speech Synthesis** (`window.speechSynthesis`) — fallback using the active language pack's BCP-47 `locale`.
3. **Synthesized Web Audio Chime** — gentle fallback if speech synthesis is unavailable.

## Bundled Core Sound Effects

Verified automatically by `npm run verify:assets`:

`tap.wav`, `pop.wav`, `flip.wav`, `bump.wav`, `retry.wav`, `chime.wav`, `success.wav` in `/assets/audio/sfx/`.

## Optional Recorded Speech Manifest (`public/assets/audio/audio-manifest.json`)

Tracks **136 optional English pronunciation clips**:

- **Alphabet** (`78` clips): letters (`a–z`), words, phonics.
- **Colors** (`10` clips): `/assets/audio/en/colors/color-*.mp3`
- **Shapes** (`8` clips): `/assets/audio/en/shapes/shape-*.mp3`
- **Numbers** (`21` clips): `/assets/audio/en/numbers/number-0.mp3` … `number-20.mp3`
- **Calculator Operators & Messages** (`8` clips): `add`, `subtract`, `equals`, `clear`, `backspace`, `negative-blocked`, `max-exceeded`, `cleared`.
- **Quiz Prompts** (`6` clips): `count-instruction`, `find-letter`, `find-color`, `find-shape`, `find-number`, `sequence-next`.
- **Encouragement Phrases** (`5` clips): `yay-did-it`, `wonderful-job`, `hooray-found-it`, `good-try`, `almost-look`.

> **Important for New Language Packs**: Browser `speechSynthesis` is useful for development, but **verified native-speaker recorded pronunciations** should be supplied before releasing Bengali, Hindi, or any additional language pack in production.
