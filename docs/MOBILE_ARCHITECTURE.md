# Mobile Architecture & Build Guide (Phase 6 — Capacitor)

Little Learners uses **Capacitor 8** to ship **one shared React + TypeScript + Vite codebase** across Web/PWA, Android, and iOS.

## Development Rule (Mandatory)

> **New features must be implemented in the shared layer (`src/`) by default. Platform-specific implementations require a clear technical reason and must live inside `src/core/platform/`.**

Learning modules, vocabulary packs, stories, quizzes, translations, fonts, illustrations, and progress schemas are **never** duplicated between Web, Android, and iOS.

---

## Architecture Diagram

```text
Little Learners
├── Shared React Application (src/)
│   ├── Learning modules (11 modules)
│   ├── Vocabulary, Alphabet, Numbers, Calculator, Stories engines
│   ├── Language packs (en, bn, hi) + bundled OFL fonts
│   ├── Progress logic (v2 ProgressSnapshot schema)
│   └── Parent Dashboard & Parent Settings
│
├── Platform Adapters (src/core/platform/)
│   ├── platformService.ts      # Centralized web / android / ios detection
│   ├── progressStorage.ts      # WebProgressStorage (IndexedDB) + Android/IOS Preferences
│   ├── preferencesStorage.ts   # Native SharedPreferences / UserDefaults mirror
│   ├── nativeTtsAdapter.ts     # Native Android TextToSpeech / iOS AVSpeechSynthesizer
│   ├── hapticsService.ts       # Gentle tap/success/retry haptics (parent-togglable)
│   └── lifecycleService.ts     # Pause/resume audio stop, Android back button, StatusBar, Splash, Keyboard
│
├── Web / PWA Output
│   └── dist/ (existing Vercel deployment + Workbox offline caching)
│
└── Native Shells
    ├── android/  (Gradle, JDK 21, compileSdk 36, targetSdk 36, minSdk 24)
    └── ios/      (Xcode SwiftPM project — requires macOS + Xcode to compile)
```

---

## Storage Evaluation: `@capacitor/preferences` vs Native SQLite

For Phase 6, Little Learners uses a unified `ProgressStorage` abstraction:
- **Web**: `WebProgressStorage` backed by **IndexedDB** (`little-learners-progress` v2).
- **Android**: `AndroidProgressStorage` backed by **Android `SharedPreferences`** via `@capacitor/preferences`.
- **iOS**: `IOSProgressStorage` backed by **iOS `UserDefaults`** via `@capacitor/preferences`.

Why `@capacitor/preferences` instead of `@capacitor-community/sqlite` right now?
- Toddler progress snapshots are compact JSON documents (typically `< 50 KB`).
- Atomic key-value writes with a `:bak` backup key guard against interrupted writes and WebView cache evictions.
- Zero extra native C++/SQLite dependencies, fewer permissions, simpler Gradle/Xcode builds, and 100% identical v2 `ProgressSnapshot` export format across all platforms.
- Automatic one-time migration copies any existing WebView IndexedDB progress into native storage on first mobile launch.

---

## Audio & Speech Architecture

1. Local bundled WAV SFX (`7`) and synthesized animal WAV previews (`12`, `match-sound` gated pending authentic recordings) play offline via Howler.js inside `assets/public/`.
2. On Android/iOS, `audioService.speak()` routes through `nativeTtsAdapter` (`@capacitor-community/text-to-speech`).
3. **Strict non-English voice guard**: `nativeTtsAdapter` checks `TextToSpeech.getSupportedLanguages()` before speaking. If no `bn`/`hi` voice is installed on the device, English voices are **blocked**, a gentle chime plays, and the subtle status hint is displayed.
4. On app background/pause, `lifecycleService` calls `audioService.stopAll()` immediately.

---

## Branding & Permissions

- **App ID / Bundle ID**: `app.littlelearners.toddler`
- **Display Name**: `Little Learners`
- **Brand Background**: `#FFF8EB` (warm cream adaptive icon, splash screen, and system bars)
- **Asset Generator**: Run `python3 scripts/generate-mobile-assets.py` after updating `public/icons/icon-*.png`.
- **Android Permissions**: Only `android.permission.INTERNET` (default Capacitor WebView baseline). Zero camera, microphone, location, contacts, storage, ads ID, or tracking permissions.

---

## Prerequisites

- **Node.js**: `>= 22.0.0` (Capacitor 8 requirement)
- **npm**: `>= 10`
- **Android Builds**:
  - JDK **21** (`JAVA_HOME` configured)
  - Android Studio (latest stable) or Android Command-Line Tools
  - Android SDK Platform **36** & Build-Tools **35.0.0+**
- **iOS Builds** (macOS only):
  - macOS with **Xcode 16+** and Xcode Command Line Tools
  - Uses **Swift Package Manager (`Package.swift`)** — no CocoaPods required

---

## Development & Build Commands

```bash
# Web development & verification
npm run dev
npm run verify:assets
npm run lint
npm run typecheck
npm test
npm run build
PW_CHANNEL=chrome npm run test:e2e

# Mobile sync
npm run build:mobile      # Verify assets + tsc + vite build + cap sync (android & ios)
npm run mobile:sync       # Sync dist/ into android/ & ios/ without rebuilding
npm run mobile:android    # Sync android/ and open in Android Studio
npm run mobile:ios        # Sync ios/ and open in Xcode (macOS only)
```

---

## Android Studio: Open, Run, Debug & Build

### 1. Open and Run in Android Studio
```bash
npm run build:mobile
npx cap open android
```
1. Wait for Gradle Sync to finish.
2. Select an Android Emulator (AVD — e.g., Pixel 7 API 35, small phone API 34, or Pixel Tablet) or connect a physical Android device with **USB Debugging** enabled.
3. Click **Run (`▶`)** to install and launch **Little Learners**.

### 2. Generate a Debug APK (CLI)
```bash
cd android
./gradlew assembleDebug
```
Output APK: `android/app/build/outputs/apk/debug/app-debug.apk`

Install onto a connected device or emulator:
```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

### 3. Generate a Release AAB (Google Play)
1. Create or configure an upload keystore (never commit `.jks`/`.keystore` files or passwords to git).
2. Add signing config in Android Studio (**Build → Generate Signed App Bundle / APK → Android App Bundle**) or via Gradle environment variables.
3. Run:
   ```bash
   cd android
   ./gradlew bundleRelease
   ```
Output AAB: `android/app/build/outputs/bundle/release/app-release.aab`

### 4. Debugging WebView on Android
- Launch the debug build, open Chrome on your desktop, and visit `chrome://inspect/#devices` to inspect DOM, Console, Storage, and Network traffic inside the Android WebView.

---

## iOS Setup (macOS + Xcode Required)

The Capacitor iOS project (`ios/App/`) is already scaffolded and branded (`app.littlelearners.toddler`, SwiftPM plugins, icons, splash). On a **Mac with Xcode**:

```bash
npm run build:mobile
npx cap open ios
```
1. Select the `App` target → **Signing & Capabilities** → select your Apple Developer Team.
2. Choose an iPhone or iPad simulator (or connected device).
3. Press **Run (`⌘R`)**.
4. Test offline airplane mode, iOS audio playback (including silent switch behavior), safe-area notches, and Bengali/Hindi TTS voice availability.

> **Status Note**: iOS compilation and simulator/device testing could **not** be executed on this Linux host and remain pending on macOS with Xcode.
