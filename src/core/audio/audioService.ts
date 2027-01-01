import { Howl, Howler } from 'howler';
import type { AudioReference } from '@/core/assets/manifest';
import { hapticsService } from '@/core/platform/hapticsService';
import { nativeTtsAdapter } from '@/core/platform/nativeTtsAdapter';

export type SfxName = 'tap' | 'pop' | 'success' | 'retry' | 'bump' | 'flip' | 'chime';

const SFX_PATHS: Record<SfxName, string> = {
  tap: '/assets/audio/sfx/tap.wav',
  pop: '/assets/audio/sfx/pop.wav',
  success: '/assets/audio/sfx/success.wav',
  retry: '/assets/audio/sfx/retry.wav',
  bump: '/assets/audio/sfx/bump.wav',
  flip: '/assets/audio/sfx/flip.wav',
  chime: '/assets/audio/sfx/chime.wav',
};

export interface AudioConfig {
  /** Legacy master volume retained for backward compatibility (0.0 to 1.0). */
  volume: number;
  /** Independent speech pronunciation volume (0.0 to 1.0). */
  speechVolume: number;
  /** Independent UI / celebration sound-effect volume (0.0 to 1.0). */
  sfxVolume: number;
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  locale: string;
}

export interface AudioStateSnapshot {
  unlocked: boolean;
  speaking: boolean;
  hasLastSpoken: boolean;
  voiceUnavailableLocale: string | null;
}

type AudioListener = (state: AudioStateSnapshot) => void;

type ReplayableItem =
  | { kind: 'ref'; ref: AudioReference; locale?: string }
  | { kind: 'sequence'; refs: AudioReference[]; locale?: string }
  | { kind: 'text'; text: string; locale?: string; rate?: number; pitch?: number };

function clampUnit(value: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return 0.85;
  return Math.min(1, Math.max(0, value));
}

/**
 * Centralized audio service combining:
 * 1. Howler.js for local SFX & recorded voice pack files.
 * 2. Web Audio API synthesized fallback chimes (zero latency, works offline).
 * 3. Offline browser Web Speech API fallback when no recorded voice file exists.
 *
 * Supports separate speech and sound-effect volume levels, replay, cancellation,
 * anti-overlap guards, and browser autoplay unlocking via user interaction.
 */
export class AudioService {
  private config: AudioConfig = {
    volume: 0.85,
    speechVolume: 0.85,
    sfxVolume: 0.7,
    sfxEnabled: true,
    voiceEnabled: true,
    locale: 'en-US',
  };

  private unlocked = false;
  private speaking = false;
  private audioCtx: AudioContext | null = null;
  private sfxCache = new Map<SfxName, Howl>();
  private activeVoiceHowl: Howl | null = null;
  private listeners = new Set<AudioListener>();
  private sequenceToken = 0;
  private lastSpoken: ReplayableItem | null = null;
  private voiceUnavailableLocale: string | null = null;

  configure(next: Partial<AudioConfig>): void {
    const merged: AudioConfig = { ...this.config, ...next };
    // Preserve backward compatibility when callers only update `volume`.
    if (next.volume !== undefined) {
      merged.volume = clampUnit(next.volume);
      if (next.speechVolume === undefined) merged.speechVolume = merged.volume;
      if (next.sfxVolume === undefined) merged.sfxVolume = merged.volume;
    }
    if (next.speechVolume !== undefined) {
      merged.speechVolume = clampUnit(next.speechVolume);
    }
    if (next.sfxVolume !== undefined) {
      merged.sfxVolume = clampUnit(next.sfxVolume);
    }
    if (next.locale !== undefined && next.locale !== this.config.locale) {
      this.stopSpeech();
      this.voiceUnavailableLocale = null;
      this.emit();
    }
    this.config = merged;

    try {
      // Keep Howler global gain at 1 so individual SFX & voice Howls respect separate volumes.
      Howler.volume(1);
    } catch {
      // Ignore in test/headless environments without audio devices.
    }
  }

  getConfig(): AudioConfig {
    return { ...this.config };
  }

  isUnlocked(): boolean {
    return this.unlocked;
  }

  isSpeaking(): boolean {
    return this.speaking;
  }

  hasLastSpoken(): boolean {
    return this.lastSpoken !== null;
  }

  getVoiceUnavailableLocale(): string | null {
    return this.voiceUnavailableLocale;
  }

  /**
   * Checks whether browser SpeechSynthesis provides a voice matching the requested BCP-47 locale.
   * Used to prevent English voices from attempting to read Bengali or Hindi text.
   */
  hasVoiceForLocale(locale: string): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    const voices = window.speechSynthesis.getVoices?.() ?? [];
    if (voices.length === 0) return false;
    const target = locale.toLowerCase();
    const prefix = target.split('-')[0];
    return voices.some(
      (v) => v.lang.toLowerCase() === target || v.lang.toLowerCase().startsWith(prefix)
    );
  }

  subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snapshot: AudioStateSnapshot = {
      unlocked: this.unlocked,
      speaking: this.speaking,
      hasLastSpoken: this.lastSpoken !== null,
      voiceUnavailableLocale: this.voiceUnavailableLocale,
    };
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }

  /** Must be triggered by a user gesture (click/tap/keydown). */
  unlock(): void {
    if (!this.unlocked) {
      this.unlocked = true;
      this.emit();
    }

    try {
      const ctx = this.ensureAudioContext();
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore browsers that restrict AudioContext creation.
    }
  }

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.audioCtx) return this.audioCtx;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      this.audioCtx = new AudioCtx();
      return this.audioCtx;
    } catch {
      return null;
    }
  }

  private getEffectiveSfxVolume(): number {
    if (!this.config.sfxEnabled) return 0;
    return clampUnit(this.config.sfxVolume);
  }

  private getEffectiveSpeechVolume(): number {
    if (!this.config.voiceEnabled) return 0;
    return clampUnit(this.config.speechVolume);
  }

  playSfx(name: SfxName): void {
    this.unlock();
    const sfxVol = this.getEffectiveSfxVolume();
    if (sfxVol <= 0) return;

    // Try Howler local WAV first; synthesize friendly Web Audio tone as resilient fallback.
    try {
      let howl = this.sfxCache.get(name);
      if (!howl) {
        howl = new Howl({
          src: [SFX_PATHS[name]],
          volume: sfxVol,
          preload: true,
          onloaderror: () => {
            this.playSynthTone(name);
          },
          onplayerror: () => {
            this.playSynthTone(name);
          },
        });
        this.sfxCache.set(name, howl);
      }
      howl.volume(sfxVol);
      howl.play();
    } catch {
      this.playSynthTone(name);
    }
  }

  /** Semantic UI & feedback helpers so modules stay decoupled from SFX filenames. */
  playUiTap(): void {
    this.playSfx('tap');
    void hapticsService.tap();
  }

  playSuccess(): void {
    this.playSfx('success');
    void hapticsService.success();
  }

  playRetry(): void {
    this.playSfx('retry');
    void hapticsService.retry();
  }

  private playSynthTone(name: SfxName): void {
    const ctx = this.ensureAudioContext();
    const sfxVol = this.getEffectiveSfxVolume();
    if (!ctx || sfxVol <= 0) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const vol = Math.min(0.25, sfxVol * 0.22);

    switch (name) {
      case 'tap':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.06);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      case 'pop':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.13);
        break;
      case 'flip':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.12);
        gain.gain.setValueAtTime(vol * 0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.16);
        break;
      case 'retry':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(329.63, now);
        osc.frequency.setValueAtTime(392.0, now + 0.11);
        gain.gain.setValueAtTime(vol * 0.85, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.29);
        break;
      case 'bump':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.16);
        gain.gain.setValueAtTime(vol * 0.9, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.21);
        break;
      case 'success':
      case 'chime':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.start(now);
        osc.stop(now + 0.44);
        break;
    }
  }

  /**
   * Plays an AudioReference:
   * 1. If a local `file` path is provided, plays it via Howler.js.
   * 2. Otherwise (or on load error), speaks `speechText` using browser Web Speech API.
   * 3. If speech synthesis is unavailable, plays a gentle chime so feedback never silently breaks.
   */
  async playReference(ref: AudioReference, locale?: string): Promise<void> {
    this.unlock();
    this.lastSpoken = { kind: 'ref', ref, locale };
    const speechVol = this.getEffectiveSpeechVolume();
    if (speechVol <= 0) {
      this.emit();
      return;
    }

    this.stopSpeech();
    const token = ++this.sequenceToken;

    if (ref.file) {
      const played = await this.tryPlayFile(ref.file, token, speechVol);
      if (played || token !== this.sequenceToken) return;
    }

    await this.speak(ref.speechText, {
      locale: locale ?? this.config.locale,
      rate: ref.speechRate ?? 0.92,
      pitch: ref.speechPitch ?? 1.1,
      token,
      recordLast: false,
    });
  }

  /** Semantic pronunciation helpers keyed directly to language-pack AudioReferences. */
  async playLetter(ref: AudioReference, locale?: string): Promise<void> {
    this.playSfx('pop');
    await this.playReference(ref, locale);
  }

  async playWord(ref: AudioReference, locale?: string): Promise<void> {
    this.playSfx('tap');
    await this.playReference(ref, locale);
  }

  async playPhonic(ref: AudioReference, locale?: string): Promise<void> {
    this.playSfx('chime');
    await this.playReference(ref, locale);
  }

  async playNumber(ref: AudioReference, locale?: string): Promise<void> {
    this.playSfx('pop');
    await this.playReference(ref, locale);
  }

  async playOperator(ref: AudioReference, locale?: string): Promise<void> {
    this.playSfx('tap');
    await this.playReference(ref, locale);
  }

  /** Replays the most recently spoken reference, sequence, or text. */
  async replayLast(): Promise<void> {
    const item = this.lastSpoken;
    if (!item) return;
    if (item.kind === 'ref') {
      await this.playReference(item.ref, item.locale);
    } else if (item.kind === 'sequence') {
      await this.playSequence(item.refs, item.locale);
    } else {
      await this.speak(item.text, {
        locale: item.locale,
        rate: item.rate,
        pitch: item.pitch,
      });
    }
  }

  private tryPlayFile(src: string, token: number, volume: number): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        let settled = false;
        const done = (ok: boolean) => {
          if (settled) return;
          settled = true;
          resolve(ok);
        };
        const howl = new Howl({
          src: [src],
          volume,
          html5: false,
          onplay: () => {
            if (token === this.sequenceToken) {
              this.speaking = true;
              this.emit();
            }
          },
          onend: () => {
            if (this.activeVoiceHowl === howl) this.activeVoiceHowl = null;
            if (token === this.sequenceToken) {
              this.speaking = false;
              this.emit();
            }
            done(true);
          },
          onloaderror: () => {
            if (this.activeVoiceHowl === howl) this.activeVoiceHowl = null;
            done(false);
          },
          onplayerror: () => {
            if (this.activeVoiceHowl === howl) this.activeVoiceHowl = null;
            done(false);
          },
        });
        this.activeVoiceHowl = howl;
        howl.play();
      } catch {
        resolve(false);
      }
    });
  }

  async speak(
    text: string,
    options?: { locale?: string; rate?: number; pitch?: number; token?: number; recordLast?: boolean }
  ): Promise<void> {
    this.unlock();
    if (options?.recordLast !== false) {
      this.lastSpoken = {
        kind: 'text',
        text,
        locale: options?.locale,
        rate: options?.rate,
        pitch: options?.pitch,
      };
    }

    const speechVol = this.getEffectiveSpeechVolume();
    if (speechVol <= 0 || !text.trim()) {
      this.emit();
      return;
    }

    const token = options?.token ?? ++this.sequenceToken;
    if (options?.token === undefined) {
      this.stopSpeech();
      this.sequenceToken = token;
    }

    const targetLocale = options?.locale ?? this.config.locale;
    if (nativeTtsAdapter.isAvailable()) {
      this.speaking = true;
      this.emit();
      const nativeResult = await nativeTtsAdapter.speak(text, {
        locale: targetLocale,
        rate: options?.rate ?? 0.92,
        pitch: options?.pitch ?? 1.05,
        volume: speechVol,
      });
      if (token === this.sequenceToken) {
        this.speaking = false;
      }
      if (nativeResult.status === 'spoken') {
        if (this.voiceUnavailableLocale !== null) {
          this.voiceUnavailableLocale = null;
        }
        this.emit();
        return;
      }
      if (nativeResult.status === 'voice-unavailable') {
        this.voiceUnavailableLocale = targetLocale;
        this.playSynthTone('chime');
        this.emit();
        return;
      }
      this.emit();
    }

    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      this.playSynthTone('chime');
      return;
    }

    await new Promise<void>((resolve) => {
      let timerId: number | undefined;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        if (timerId !== undefined) {
          window.clearTimeout(timerId);
          timerId = undefined;
        }
        if (token === this.sequenceToken) {
          this.speaking = false;
          this.emit();
        }
        resolve();
      };

      try {
        const synth = window.speechSynthesis;
        synth.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = options?.locale ?? this.config.locale;
        utterance.rate = options?.rate ?? 0.92;
        utterance.pitch = options?.pitch ?? 1.1;
        utterance.volume = speechVol;

        // Try matching a voice for the requested locale.
        const voices = synth.getVoices?.() ?? [];
        const langPrefix = utterance.lang.split('-')[0].toLowerCase();
        const matchingVoice =
          voices.find((v) => v.lang.toLowerCase() === utterance.lang.toLowerCase()) ??
          voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));

        // Strictly prevent English (or unknown) voices from reading Bengali/Hindi text.
        if (langPrefix !== 'en' && !matchingVoice) {
          this.voiceUnavailableLocale = utterance.lang;
          this.playSynthTone('chime');
          this.emit();
          finish();
          return;
        }

        if (this.voiceUnavailableLocale !== null) {
          this.voiceUnavailableLocale = null;
          this.emit();
        }

        if (matchingVoice) {
          utterance.voice = matchingVoice;
        }

        utterance.onstart = () => {
          if (token === this.sequenceToken) {
            this.speaking = true;
            this.emit();
          }
        };
        utterance.onend = finish;
        utterance.onerror = finish;

        synth.speak(utterance);
        // Safety resolve timeout in case a browser never fires onend.
        timerId = window.setTimeout(finish, Math.max(2500, text.length * 140));
      } catch {
        this.playSynthTone('chime');
        finish();
      }
    });
  }

  /** Plays a sequence of AudioReferences back-to-back, cancelling if user taps something else. */
  async playSequence(refs: AudioReference[], locale?: string): Promise<void> {
    this.unlock();
    this.lastSpoken = { kind: 'sequence', refs, locale };
    const speechVol = this.getEffectiveSpeechVolume();
    if (speechVol <= 0) {
      this.emit();
      return;
    }

    this.stopSpeech();
    const myToken = ++this.sequenceToken;

    for (const ref of refs) {
      if (myToken !== this.sequenceToken) return;
      if (ref.file) {
        const played = await this.tryPlayFile(ref.file, myToken, speechVol);
        if (played) continue;
      }
      if (myToken !== this.sequenceToken) return;
      await this.speak(ref.speechText, {
        locale: locale ?? this.config.locale,
        rate: ref.speechRate ?? 0.92,
        pitch: ref.speechPitch ?? 1.1,
        token: myToken,
        recordLast: false,
      });
    }
  }

  stopSpeech(): void {
    this.sequenceToken++;
    if (nativeTtsAdapter.isAvailable()) {
      void nativeTtsAdapter.stop();
    }
    if (this.activeVoiceHowl) {
      try {
        this.activeVoiceHowl.stop();
      } catch {
        // ignore
      }
      this.activeVoiceHowl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (this.speaking) {
      this.speaking = false;
      this.emit();
    }
  }

  stopAll(): void {
    this.stopSpeech();
    for (const howl of this.sfxCache.values()) {
      try {
        howl.stop();
      } catch {
        // ignore
      }
    }
  }
}

export const audioService = new AudioService();
