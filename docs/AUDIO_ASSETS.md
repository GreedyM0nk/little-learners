# Audio Assets Guide

Little Learners uses a centralized, offline-friendly audio service (`src/core/audio/audioService.ts`) that layers three playback tiers:

1. **Local Recorded Audio Files** (Howler.js) — when `AudioReference.file` is set and the file exists.
2. **Offline Browser Speech Synthesis** (`window.speechSynthesis`) — automatic fallback using the active language pack's BCP-47 `locale`.
3. **Synthesized Web Audio Chime** — gentle fallback when speech synthesis is unavailable.

## Bundled Core Sound Effects (Active Now)

All core SFX WAV files are generated locally by `npm run generate:assets` and verified by `npm run verify:assets`:

| SFX Name | File Path | Purpose |
| --- | --- | --- |
| `tap` | `/assets/audio/sfx/tap.wav` | Gentle UI button tap |
| `pop` | `/assets/audio/sfx/pop.wav` | Friendly letter / number pop |
| `flip` | `/assets/audio/sfx/flip.wav` | Card navigation & clear |
| `bump` | `/assets/audio/sfx/bump.wav` | Soft boundary nudge |
| `retry` | `/assets/audio/sfx/retry.wav` | Warm, encouraging two-note retry cue (never harsh) |
| `chime` | `/assets/audio/sfx/chime.wav` | Phonic & replay chime |
| `success` | `/assets/audio/sfx/success.wav` | Cheerful celebration chord |

## Optional Recorded Speech Manifest

The complete list of 107 optional English pronunciation clips is tracked in [`public/assets/audio/audio-manifest.json`](../public/assets/audio/audio-manifest.json):

- **Alphabet Letters (`26` files)**: `/assets/audio/en/alphabet/letter-a.mp3` … `letter-z.mp3`
- **Alphabet Words (`26` files)**: `/assets/audio/en/alphabet/word-a.mp3` … `word-z.mp3`
- **Alphabet Phonics (`26` files)**: `/assets/audio/en/alphabet/phonic-a.mp3` … `phonic-z.mp3`
- **Calculator Numbers (`21` files)**: `/assets/audio/en/calculator/number-0.mp3` … `number-20.mp3`
- **Calculator Operators (`5` files)**: `/assets/audio/en/calculator/op-add.mp3`, `op-subtract.mp3`, `op-equals.mp3`, `op-clear.mp3`, `op-backspace.mp3`
- **Calculator Messages (`3` files)**: `/assets/audio/en/calculator/msg-negative-blocked.mp3`, `msg-max-exceeded.mp3`, `msg-cleared.mp3`

### How to Enable Recorded Speech Files

1. Record or supply short, normalized mono MP3 or OGG clips (recommended: 44.1 kHz, 64–96 kbps, warm toddler-friendly pacing).
2. Place them under `public/assets/audio/<lang>/...` matching the manifest paths.
3. Add `file: '/assets/audio/en/alphabet/letter-a.mp3'` to the corresponding `AudioReference` in `src/languages/packs/en/index.ts`.
4. Add `assets/audio/**/*.mp3` to `includeAssets` in `vite.config.ts` if needed (Workbox `globPatterns` already caches `mp3` and `ogg`).
5. Run `npm run verify:assets && npm run build`.
