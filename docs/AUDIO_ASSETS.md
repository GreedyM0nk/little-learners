# Audio Assets & Multilingual Speech Guide (Phase 5)

Little Learners uses a centralized, offline-friendly audio service (`src/core/audio/audioService.ts`) with strict language-aware playback priority:

1. **Verified Local Prerecorded Audio** (Howler.js) — when `AudioReference.file` is set and present.
2. **Browser Speech Synthesis** (`window.speechSynthesis`) — matched to the active language pack's BCP-47 `locale` (`en-US`, `bn-IN`, `hi-IN`). **For non-English locales, English/mismatched voices are strictly blocked** so Bengali or Hindi text is never read aloud with an English voice.
3. **Graceful Chime Fallback** — gentle synthesized Web Audio chime + subtle `voiceUnavailableHint` status banner when no matching voice is installed.

Switching languages immediately stops any ongoing speech playback.

## Bundled Local Audio (Verified by `npm run verify:assets`)

- **Core SFX (`7` WAVs)** in `/assets/audio/sfx/`: `tap.wav`, `pop.wav`, `flip.wav`, `bump.wav`, `retry.wav`, `chime.wav`, `success.wav`.
  - License: Original procedural audio generated in-repo (CC0-equivalent / MIT).
- **Animal Calls (`12` WAVs)** in `/assets/audio/animals/`: `dog.wav`, `cat.wav`, `cow.wav`, `goat.wav`, `horse.wav`, `lion.wav`, `elephant.wav`, `tiger.wav`, `monkey.wav`, `duck.wav`, `parrot.wav`, `owl.wav`.
  - Audit status: Synthesized placeholders (`secondaryAudioVerified: false`); the `match-sound` quiz tab remains disabled until verified authentic CC0/CC-BY recordings replace them.
  - License: Original procedural audio generated via `scripts/generate-animal-audio.mjs`.

## Per-Language Speech Coverage & Manifests

| Language | Manifest | Recorded Speech | Browser Speech Fallback | Native Review |
| --- | --- | --- | --- | --- |
| English (`en`) | [`audio-manifest.json`](../public/assets/audio/audio-manifest.json) | 0 MP3s (19 shared WAVs bundled) | `en-US` Web Speech | Baseline complete |
| Bengali (`bn`) | [`audio-manifest.bn.json`](../public/assets/audio/audio-manifest.bn.json) | 0 MP3s (uses shared SFX/animal WAVs) | Strict `bn-IN`/`bn` voice match only | **Pending native review** |
| Hindi (`hi`) | [`audio-manifest.hi.json`](../public/assets/audio/audio-manifest.hi.json) | 0 MP3s (uses shared SFX/animal WAVs) | Strict `hi-IN`/`hi` voice match only | **Pending native review** |

### Device Limitations for Speech Synthesis
- Desktop Linux/headless browsers and some iOS/Android devices do not ship `bn-IN` or `hi-IN` system voices by default. On those devices, Little Learners plays a gentle chime and shows a friendly status note rather than mispronouncing text with an English voice.
- Supply verified, native-speaker prerecorded MP3/OGG clips under `/assets/audio/{en,bn,hi}/` before declaring native-quality pronunciation complete.
